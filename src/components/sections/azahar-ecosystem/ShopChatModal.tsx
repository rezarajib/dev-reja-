"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Send, X } from "lucide-react";
import { Button, InputField } from "@/components/ui";
import { inquiryQuestions } from "@/data/directoryConfig";
import type { ShopMessage, ShopProfile } from "@/types/shop";

export function ShopChatModal({
  shop,
  messages,
  onClose,
  onSend,
}: {
  shop: ShopProfile | null;
  messages: ShopMessage[];
  onClose: () => void;
  onSend: (message: ShopMessage) => void;
}) {
  const [senderName, setSenderName] = useState("আপনি");
  const [text, setText] = useState("");

  function send(messageText: string, quickTag = "") {
    if (!shop || !messageText.trim()) return;
    onSend({
      id: crypto.randomUUID(),
      shopId: shop.id,
      senderName: senderName.trim() || "আপনি",
      text: messageText.trim(),
      quickTag,
      createdAt: new Date().toISOString(),
    });
    setText("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(text, "নিজস্ব প্রশ্ন");
  }

  return (
    <AnimatePresence>
      {shop && (
        <motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
          <motion.section role="dialog" aria-modal="true" aria-labelledby="shop-chat-title" className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl" initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }}>
            <header className="flex items-start justify-between border-b border-slate-200 p-5">
              <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">দ্রুত অনুসন্ধান</p><h2 id="shop-chat-title" className="mt-1 text-lg font-bold text-slate-900">{shop.shopName}</h2><p className="mt-1 text-sm text-slate-600">{shop.bazaarName} · {shop.ownerName}</p></div>
              <button onClick={onClose} aria-label="মেসেজ বন্ধ করুন" className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100"><X size={19} /></button>
            </header>
            <div className="space-y-4 overflow-y-auto p-5">
              <InputField label="আপনার নাম" value={senderName} onChange={(event) => setSenderName(event.target.value)} placeholder="আপনার নাম" />
              <div><p className="mb-2 text-sm font-medium text-slate-700">দ্রুত জিজ্ঞাসা</p><div className="flex flex-wrap gap-2">{inquiryQuestions.map((question) => <Button key={question} variant="outline" size="sm" onClick={() => send(question, question)}>{question}</Button>)}</div></div>
              <div className="max-h-56 min-h-28 space-y-3 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-3">
                {!messages.length ? <p className="py-8 text-center text-sm text-slate-500">এখনো কোনো জিজ্ঞাসা নেই। উপরের দ্রুত প্রশ্ন বা নিজের বার্তা পাঠান।</p> : messages.map((message) => (
                  <motion.article key={message.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="ml-auto max-w-[90%] rounded-2xl rounded-br-sm bg-emerald-100 px-4 py-3">
                    {message.quickTag && <p className="mb-1 text-xs font-medium text-emerald-800">{message.quickTag}</p>}
                    <p className="text-sm text-slate-900">{message.text}</p>
                    <p className="mt-2 text-right text-[11px] text-slate-500">{message.senderName} · {new Date(message.createdAt).toLocaleString("bn-BD", { timeZone: "Asia/Dhaka", dateStyle: "short", timeStyle: "short" })}</p>
                  </motion.article>
                ))}
              </div>
              <p className="text-xs leading-5 text-slate-500"><MessageCircle size={13} className="mr-1 inline text-emerald-700" />জিজ্ঞাসাগুলো এই ডিভাইসে সংরক্ষিত হয়; সরাসরি যোগাযোগে ফোন বা WhatsApp ব্যবহার করুন।</p>
              <form onSubmit={submit} className="flex items-end gap-2"><InputField label="আপনার বার্তা" value={text} onChange={(event) => setText(event.target.value)} placeholder="পণ্য বা সেবা সম্পর্কে লিখুন" /><Button type="submit" aria-label="বার্তা পাঠান" disabled={!text.trim()}><Send size={17} /></Button></form>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
