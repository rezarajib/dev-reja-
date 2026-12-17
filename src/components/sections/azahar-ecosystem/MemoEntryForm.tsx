"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { commodities } from "@/lib/marketAnalytics";
import marketRatesData from "@/data/market-rates.json";
import memoConfig from "@/data/memos-config.json";
import { getMemoSnapshot } from "@/lib/memoStore";
import type { ShopOwnerProfile } from "@/types/auth";
import type { CommodityName, MemoEntry } from "@/types/memo";

const products = memoConfig.quickProducts;
const conditions = memoConfig.conditions;
const rateUnits = memoConfig.rateUnits as RateUnit[];
const initialCommodity = commodities.find((commodity) => commodity === memoConfig.defaultCommodity) ?? commodities[0];
const selectClass =
  "h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-500";
const inputClass =
  "h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500";

type PaymentChoice = "নগদ" | "বাকি" | "আংশিক";
type RateUnit = "মণ" | "কেজি";
type ExtendedMemoEntry = MemoEntry & {
  productName: string;
  condition: string;
  note: string;
  grossWeightKg: number;
  bagDeductionKg: number;
  paymentChoice: PaymentChoice;
  cashPaid: number;
  dueAmount: number;
};

function resolveCommodity(productName: string): CommodityName | undefined {
  const normalized = productName.trim();
  if (normalized === "ডাল") return "মসুর ডাল";
  return commodities.find((commodity) => commodity === normalized);
}

function latestRatePerMon(commodity: CommodityName): number {
  const latest = getMemoSnapshot().memos
    .filter((memo) => memo.commodity === commodity)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
  if (!latest) {
    return marketRatesData.rates.find((item) => item.commodity === commodity)?.ratePerMaund ?? 0;
  }
  if (latest.unit === "কেজি") return latest.rate * marketRatesData.unitConversions.kilogramsPerMaund;
  if (latest.unit === "বস্তা") {
    return latest.rate * marketRatesData.unitConversions.kilogramsPerMaund /
      marketRatesData.unitConversions.kilogramsPerSack;
  }
  return latest.rate;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 }).format(value);
}

function formatTaka(value: number) {
  return `৳${formatNumber(value)}`;
}

export function MemoEntryForm({
  owner,
  onAddMemo,
}: {
  owner: ShopOwnerProfile;
  onAddMemo: (memo: MemoEntry) => void;
}) {
  const [productName, setProductName] = useState<string>(initialCommodity);
  const [condition, setCondition] = useState("");
  const [mon, setMon] = useState("");
  const [kg, setKg] = useState("");
  const [bagDeduction, setBagDeduction] = useState("");
  const [ratePerMon, setRatePerMon] = useState(() => String(latestRatePerMon(initialCommodity) || ""));
  const [rateUnit, setRateUnit] = useState<RateUnit>(memoConfig.rateUnits[0] as RateUnit);
  const [paymentChoice, setPaymentChoice] = useState<PaymentChoice>(memoConfig.defaultPaymentChoice as PaymentChoice);
  const [cashPaidInput, setCashPaidInput] = useState("");
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const grossWeightKg = Number(mon || 0) * marketRatesData.unitConversions.kilogramsPerMaund + Number(kg || 0);
  const bagDeductionKg = Number(bagDeduction || 0);
  const netWeightKg = Math.max(0, grossWeightKg - bagDeductionKg);
  const netMon = netWeightKg / marketRatesData.unitConversions.kilogramsPerMaund;
  const currentRate = Number(ratePerMon || 0);
  const perKgRate = currentRate / marketRatesData.unitConversions.kilogramsPerMaund;
  const subtotal = Math.round(netMon * currentRate * 100) / 100;
  const cashPaid =
    paymentChoice === "নগদ"
      ? subtotal
      : paymentChoice === "বাকি"
        ? 0
        : Math.min(subtotal, Number(cashPaidInput || 0));
  const dueAmount = Math.max(0, Math.round((subtotal - cashPaid) * 100) / 100);
  const selectedCommodity = resolveCommodity(productName);
  const todayRate = selectedCommodity ? latestRatePerMon(selectedCommodity) : 0;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const partyName = formRef.current?.elements.namedItem("partyName");
    const marketHub = formRef.current?.elements.namedItem("marketHub");
    if (partyName instanceof HTMLInputElement) partyName.value = params.get("memoParty") ?? "";
    if (marketHub instanceof HTMLInputElement) marketHub.value = params.get("memoMarket") ?? "";
  }, []);

  function chooseProduct(value: string) {
    setProductName(value);
    setError("");
    const commodity = resolveCommodity(value);
    setRatePerMon(commodity ? String(latestRatePerMon(commodity) || "") : "");
  }

  function changeRateUnit(unit: "মণ" | "কেজি") {
    setRateUnit(unit);
  }

  function adjustRate(amount: number) {
    const base = Number(ratePerMon || 0);
    const perMonAdjustment = rateUnit === "মণ"
      ? amount
      : amount * marketRatesData.unitConversions.kilogramsPerMaund;
    setRatePerMon(String(Math.max(0, base + perMonAdjustment)));
  }

  function submitMemo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const commodity = resolveCommodity(productName);
    if (!commodity) {
      setError("এই পণ্যটি বর্তমান মেমো তালিকায় সংরক্ষণযোগ্য নয়। বিদ্যমান তালিকার পণ্য বেছে নিন।");
      return;
    }
    if (netWeightKg <= 0 || bagDeductionKg > grossWeightKg) {
      setError("ওজন দিন এবং বস্তা বাদ ওজন মোট ওজনের বেশি নয় নিশ্চিত করুন।");
      return;
    }
    if (currentRate <= 0) {
      setError("একক দর শূন্যের বেশি লিখুন।");
      return;
    }
    if (paymentChoice === "আংশিক" && (cashPaid <= 0 || cashPaid >= subtotal)) {
      setError("আংশিক পেমেন্টে নগদ জমা মোট লেনদেনের চেয়ে কম এবং শূন্যের বেশি হতে হবে।");
      return;
    }

    const form = new FormData(event.currentTarget);
    const memo: ExtendedMemoEntry = {
      id: crypto.randomUUID(),
      ownerId: owner.id,
      shopName: owner.shopName,
      commodity,
      productName: productName.trim(),
      quantity: netMon,
      unit: "মণ",
      rate: currentRate,
      totalAmount: subtotal,
      partyName: String(form.get("partyName")),
      marketHub: String(form.get("marketHub")),
      paymentStatus: paymentChoice === "নগদ" ? "নগদ" : "বাকি",
      paymentChoice,
      cashPaid,
      dueAmount,
      condition,
      note: String(form.get("note") ?? ""),
      grossWeightKg,
      bagDeductionKg,
      createdAt: new Date().toISOString(),
    };
    onAddMemo(memo);
    event.currentTarget.reset();
    setProductName("");
    setCondition("");
    setMon("");
    setKg("");
    setBagDeduction("");
    setRatePerMon("");
    setPaymentChoice(memoConfig.defaultPaymentChoice as PaymentChoice);
    setCashPaidInput("");
    setError("");
  }

  return (
    <form ref={formRef} onSubmit={submitMemo} className="space-y-3">
      <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
        এই মেমো সংরক্ষিত হবে: <span className="font-semibold text-emerald-800">{owner.shopName}</span>
      </p>

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <label className="block space-y-1 text-sm font-medium text-slate-700">
            পণ্য
            <input
              name="productName"
              value={productName}
              onChange={(event) => chooseProduct(event.target.value)}
              className={inputClass}
              placeholder="পণ্যের নাম লিখুন"
              required
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {products.map((product) => (
              <button
                key={product}
                type="button"
                onClick={() => chooseProduct(product)}
                aria-pressed={productName === product}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  productName === product
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50"
                }`}
              >
                {product}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-slate-500">পণ্যের অবস্থা:</span>
            {conditions.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCondition(condition === item ? "" : item)}
                aria-pressed={condition === item}
                className={`rounded-full border px-2.5 py-1 text-xs transition ${
                  condition === item
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <label className="block space-y-1 text-sm font-medium text-slate-700">
            সংক্ষিপ্ত নোট <span className="font-normal text-slate-400">(ঐচ্ছিক)</span>
            <input name="note" className={inputClass} placeholder="যেমন: ২ দিন আগের" />
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-medium text-slate-700">
              ক্রেতা / পার্টির নাম
              <input name="partyName" required className={inputClass} placeholder="নাম লিখুন" />
            </label>
            <label className="space-y-1 text-sm font-medium text-slate-700">
              বাজার / মোকাম
              <input name="marketHub" required className={inputClass} placeholder="যেমন টাঙ্গাইল সদর" />
            </label>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <label className="space-y-1 text-sm font-medium text-slate-700">
              মণ
              <input type="number" min="0" step="0.01" value={mon} onChange={(event) => setMon(event.target.value)} className={inputClass} placeholder="যেমন ৩" />
            </label>
            <label className="space-y-1 text-sm font-medium text-slate-700">
              কেজি
              <input type="number" min="0" step="0.01" value={kg} onChange={(event) => setKg(event.target.value)} className={inputClass} placeholder="যেমন ৩০" />
            </label>
            <label className="space-y-1 text-sm font-medium text-slate-700">
              বস্তা বাদ (কেজি)
              <input type="number" min="0" step="0.01" value={bagDeduction} onChange={(event) => setBagDeduction(event.target.value)} className={inputClass} placeholder="ঐচ্ছিক" />
            </label>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="memo-rate" className="text-sm font-medium text-slate-700">একক দর (৳)</label>
              <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
                {rateUnits.map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => changeRateUnit(unit)}
                    aria-pressed={rateUnit === unit}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      rateUnit === unit ? "bg-white text-emerald-800 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    প্রতি {unit}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="memo-rate"
              name="rate"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={rateUnit === "মণ" ? ratePerMon : ratePerMon ? String(currentRate / marketRatesData.unitConversions.kilogramsPerMaund) : ""}
              onChange={(event) => {
                const enteredRate = Number(event.target.value);
                setRatePerMon(event.target.value ? String(rateUnit === "মণ" ? enteredRate : enteredRate * marketRatesData.unitConversions.kilogramsPerMaund) : "");
              }}
              className={inputClass}
              placeholder={rateUnit === "মণ" ? "প্রতি মণের দর" : "প্রতি কেজির দর"}
            />
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => adjustRate(-50)} className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-50">−৫০</button>
              <button type="button" onClick={() => setRatePerMon(todayRate ? String(todayRate) : "")} disabled={!todayRate} className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 disabled:cursor-not-allowed disabled:opacity-50">আজকের দর</button>
              <button type="button" onClick={() => adjustRate(50)} className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-50">+৫০</button>
              <span className="self-center text-xs text-slate-500">১ মণ = {formatNumber(marketRatesData.unitConversions.kilogramsPerMaund)} কেজি</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-2 text-center sm:grid-cols-4">
            <div><p className="text-xs text-slate-500">নিট ওজন</p><p className="mt-0.5 text-xs font-semibold text-slate-900">{formatNumber(Math.floor(netWeightKg / marketRatesData.unitConversions.kilogramsPerMaund))} মণ {formatNumber(netWeightKg % marketRatesData.unitConversions.kilogramsPerMaund)} কেজি</p></div>
            <div><p className="text-xs text-slate-500">প্রতি মণ দর</p><p className="mt-0.5 text-xs font-semibold text-slate-900">{formatTaka(currentRate)}</p></div>
            <div><p className="text-xs text-slate-500">প্রতি কেজি দর</p><p className="mt-0.5 text-xs font-semibold text-slate-900">{formatTaka(perKgRate)}</p></div>
            <div><p className="text-xs text-slate-500">উপমোট</p><p className="mt-0.5 text-xs font-bold text-emerald-700">{formatTaka(subtotal)}</p></div>
          </div>

          <div className="space-y-2">
            <label className="space-y-1 text-sm font-medium text-slate-700">
              পেমেন্ট অবস্থা
              <select
                name="paymentStatus"
                value={paymentChoice}
                onChange={(event) => setPaymentChoice(event.target.value as PaymentChoice)}
                className={selectClass}
              >
                {memoConfig.paymentChoices.map((choice) => <option key={choice} value={choice}>{choice}</option>)}
              </select>
            </label>
            {paymentChoice !== "নগদ" && (
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="space-y-1 text-sm font-medium text-slate-700">
                  নগদ জমা (৳)
                  <input
                    type="number"
                    min="0"
                    max={subtotal}
                    step="0.01"
                    value={paymentChoice === "বাকি" ? "0" : cashPaidInput}
                    onChange={(event) => setCashPaidInput(event.target.value)}
                    disabled={paymentChoice === "বাকি"}
                    className={`${inputClass} disabled:bg-slate-50 disabled:text-slate-500`}
                    placeholder="জমার পরিমাণ"
                  />
                </label>
                <div className="flex items-end justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm">
                  <span className="font-medium text-slate-700">বাকি</span>
                  <span className="font-bold text-amber-800">{formatTaka(dueAmount)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2.5">
        <div>
          <p className="text-xs text-slate-500">মোট লেনদেন</p>
          <p className="text-xl font-bold text-emerald-700">{formatTaka(subtotal)}</p>
        </div>
        <Button type="submit" size="md"><Plus size={17} /> মেমো সংরক্ষণ</Button>
      </div>
    </form>
  );
}
