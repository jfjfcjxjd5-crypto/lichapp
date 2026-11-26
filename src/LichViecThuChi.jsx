import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus, Trash2, X, Check } from "lucide-react";

const STORE = "lich-viec-thu-chi-v1";
const WD = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const WDF = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
const EASE = [0.22, 1, 0.36, 1];
const pad = (n) => String(n).padStart(2, "0");
const key = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const dkey = (t) => key(t.getFullYear(), t.getMonth(), t.getDate());
const fmt = (n) => Number(n).toLocaleString("en-US") + "đ";
const uid = () => Math.random().toString(36).slice(2, 9);

function seed() {
  const t = new Date();
  const o = (n) => dkey(new Date(t.getFullYear(), t.getMonth(), t.getDate() + n));
  return {
    [o(0)]: {
      tasks: [
        { id: uid(), text: "Nộp báo cáo nhóm", done: false },
        { id: uid(), text: "19h30 chạy bộ", done: false },
        { id: uid(), text: "Mua đồ ăn tối", done: true },
      ],
      money: [
        { id: uid(), amount: 35000, type: "chi", note: "Cà phê" },
        { id: uid(), amount: 500000, type: "thu", note: "Dạy kèm" },
      ],
    },
    [o(1)]: { tasks: [{ id: uid(), text: "8h họp lớp", done: false }], money: [] },
    [o(2)]: { tasks: [], money: [{ id: uid(), amount: 120000, type: "chi", note: "Ăn trưa với bạn" }] },
    [o(-2)]: {
      tasks: [{ id: uid(), text: "Ôn bài kiểm toán", done: true }],
      money: [{ id: uid(), amount: 2000000, type: "thu", note: "Tiền gia đình gửi" }],
    },
    [o(5)]: {
      tasks: [{ id: uid(), text: "Nộp học phí", done: false }],
      money: [{ id: uid(), amount: 1500000, type: "chi", note: "Học phí" }],
    },
  };
}

function load() {
  try {
    const r = localStorage.getItem(STORE);
    if (r) {
      const d = JSON.parse(r);
      if (d && typeof d === "object") return d;
    }
  } catch (e) {}
  return seed();
}

const card = "rounded-[20px] border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900";
const inp =
  "w-full min-w-0 rounded-xl bg-neutral-100 px-3 py-2.5 text-neutral-900 outline-none focus:ring-2 focus:ring-blue-500/50 dark:bg-neutral-800 dark:text-neutral-100";
const press = "transition active:scale-[0.97]";
const enter = (delay = 0) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 8 },
  transition: { duration: 0.45, ease: EASE, delay },
});

function Tasks({ items, onAdd, onToggle, onDel }) {
  const [v, setV] = useState("");
  const add = () => {
    const t = v.trim();
    if (!t) return;
    onAdd(t);
    setV("");
  };
  return (
    <div>
      <div className="flex gap-2">
        <input
          className={inp}
          value={v}
          placeholder="Gõ việc, vd: 19h30 chạy bộ"
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button
          onClick={add}
          aria-label="Thêm việc"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500 text-white ${press}`}
        >
          <Plus size={18} />
        </button>
      </div>
      <ul className="mt-3 space-y-1.5">
        {items.length === 0 && <li className="py-3 text-center text-sm text-neutral-500">Chưa có đầu việc nào</li>}
        <AnimatePresence initial={false}>
          {items.map((t) => (
            <motion.li
              key={t.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="flex items-center gap-3 rounded-xl bg-neutral-100 px-3 py-2.5 dark:bg-neutral-800"
            >
              <button
                onClick={() => onToggle(t.id)}
                aria-label="Hoàn thành"
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${press} ${
                  t.done ? "border-blue-500 bg-blue-500 text-white" : "border-neutral-300 dark:border-neutral-600"
                }`}
              >
                {t.done && <Check size={14} strokeWidth={3} />}
              </button>
              <span className={`min-w-0 flex-1 break-words text-[15px] transition-opacity ${t.done ? "line-through opacity-45" : ""}`}>
                {t.text}
              </span>
              <button onClick={() => onDel(t.id)} aria-label="Xóa" className={`p-1.5 text-neutral-500 ${press}`}>
                <Trash2 size={16} />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

function Money({ items, onAdd, onDel }) {
  const [amt, setAmt] = useState("");
  const [type, setType] = useState("chi");
  const [note, setNote] = useState("");
  const sum = (t) => items.filter((i) => i.type === t).reduce((s, i) => s + i.amount, 0);
  const add = () => {
    const a = Number(amt);
    if (!a) return;
    onAdd({ amount: a, type, note: note.trim() });
    setAmt("");
    setNote("");
  };
  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-green-500/15 p-3">
          <div className="text-xs text-neutral-500">Tổng thu</div>
          <div className="text-lg font-semibold text-green-600">{fmt(sum("thu"))}</div>
        </div>
        <div className="rounded-2xl bg-red-500/15 p-3">
          <div className="text-xs text-neutral-500">Tổng chi</div>
          <div className="text-lg font-semibold text-red-500">{fmt(sum("chi"))}</div>
        </div>
      </div>
      <div className="mt-3 space-y-2">
        <div className="flex gap-2">
          <input
            className={inp}
            inputMode="numeric"
            placeholder="Số tiền (đ)"
            value={amt ? Number(amt).toLocaleString("en-US") : ""}
            onChange={(e) => setAmt(e.target.value.replace(/\D/g, "").slice(0, 12))}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <div className="flex shrink-0 rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800">
            {["thu", "chi"].map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`rounded-lg px-3.5 text-sm font-medium ${press} ${
                  type === t ? (t === "thu" ? "bg-green-500 text-white" : "bg-red-500 text-white") : "text-neutral-500"
                }`}
              >
                {t === "thu" ? "Thu" : "Chi"}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <input
            className={inp}
            placeholder="Ghi chú ngắn"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <button onClick={add} className={`h-11 shrink-0 rounded-xl bg-blue-500 px-4 text-sm font-medium text-white ${press}`}>
            Thêm
          </button>
        </div>
      </div>
      <ul className="mt-3 space-y-1.5">
        {items.length === 0 && <li className="py-3 text-center text-sm text-neutral-500">Chưa có khoản thu chi nào</li>}
        <AnimatePresence initial={false}>
          {items.map((i) => (
            <motion.li
              key={i.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="flex items-center gap-3 rounded-xl bg-neutral-100 px-3 py-2.5 dark:bg-neutral-800"
            >
              <span className={`h-2 w-2 shrink-0 rounded-full ${i.type === "thu" ? "bg-green-500" : "bg-red-500"}`} />
              <span className="min-w-0 flex-1 break-words text-[15px]">{i.note || (i.type === "thu" ? "Khoản thu" : "Khoản chi")}</span>
              <span className={`shrink-0 text-[15px] font-semibold ${i.type === "thu" ? "text-green-600" : "text-red-500"}`}>
                {(i.type === "thu" ? "+" : "−") + fmt(i.amount)}
              </span>
              <button onClick={() => onDel(i.id)} aria-label="Xóa" className={`p-1.5 text-neutral-500 ${press}`}>
                <Trash2 size={16} />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

export default function LichViecThuChi() {
  const now = new Date();
  const TK = dkey(now);
  const [data, setData] = useState(load);
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [sel, setSel] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(data));
    } catch (e) {}
  }, [data]);

  const act = sel || TK;
  const cur = data[act] || { tasks: [], money: [] };
  const upd = (fn) => setData((d) => ({ ...d, [act]: fn(d[act] || { tasks: [], money: [] }) }));
  const api = {
    addT: (text) => upd((c) => ({ ...c, tasks: [...(c.tasks || []), { id: uid(), text, done: false }] })),
    togT: (id) => upd((c) => ({ ...c, tasks: c.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),
    delT: (id) => upd((c) => ({ ...c, tasks: c.tasks.filter((t) => t.id !== id) })),
    addM: (m) => upd((c) => ({ ...c, money: [...(c.money || []), { id: uid(), ...m }] })),
    delM: (id) => upd((c) => ({ ...c, money: c.money.filter((t) => t.id !== id) })),
  };

  const cells = useMemo(() => {
    const first = (new Date(ym.y, ym.m, 1).getDay() + 6) % 7; // Thứ 2 là cột đầu
    const n = new Date(ym.y, ym.m + 1, 0).getDate();
    return [...Array(first).fill(null), ...Array.from({ length: n }, (_, i) => i + 1)];
  }, [ym]);

  const go = (d) =>
    setYm(({ y, m }) => {
      const t = new Date(y, m + d, 1);
      return { y: t.getFullYear(), m: t.getMonth() };
    });
  const today = () => {
    setYm({ y: now.getFullYear(), m: now.getMonth() });
    setSel(null);
  };
  const [ay, am, ad] = act.split("-").map(Number);
  const actDate = new Date(ay, am - 1, ad);

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900 dark:bg-black dark:text-neutral-100">
      <div className="mx-auto max-w-5xl p-4 sm:p-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start lg:gap-6">
        <section className={`${card} sm:p-5`}>
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold">
              Tháng {ym.m + 1}, {ym.y}
            </h1>
            <div className="flex items-center gap-1.5">
              <button onClick={() => go(-1)} aria-label="Tháng trước" className={`flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800 ${press}`}>
                <ChevronLeft size={18} />
              </button>
              <button onClick={today} className={`h-9 rounded-full bg-neutral-100 px-3.5 text-sm font-medium text-blue-500 dark:bg-neutral-800 ${press}`}>
                Hôm nay
              </button>
              <button onClick={() => go(1)} aria-label="Tháng sau" className={`flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800 ${press}`}>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="mb-1 grid grid-cols-7">
            {WD.map((w, i) => (
              <div key={w} className={`py-1.5 text-center text-xs font-medium ${i === 6 ? "text-red-500" : "text-neutral-500"}`}>
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1">
            {cells.map((d, i) => {
              if (!d) return <div key={`b${i}`} />;
              const k = key(ym.y, ym.m, d);
              const v = data[k];
              const isT = k === TK;
              const isS = k === sel;
              const hasT = v?.tasks?.length > 0;
              const hasM = v?.money?.length > 0;
              return (
                <button key={k} onClick={() => setSel(isS ? null : k)} className={`flex flex-col items-center py-1 sm:py-1.5 ${press}`}>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-[15px] transition-colors duration-300 sm:h-10 sm:w-10 ${
                      isS ? "bg-blue-500 font-semibold text-white" : isT ? "font-semibold text-blue-500 ring-2 ring-blue-500" : ""
                    }`}
                  >
                    {d}
                  </span>
                  <span className="mt-1 flex h-1.5 gap-1">
                    {hasT && <i className="h-1.5 w-1.5 rounded-full bg-blue-500" />}
                    {hasM && <i className="h-1.5 w-1.5 rounded-full bg-orange-500" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex justify-center gap-4 text-xs text-neutral-500">
            <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-blue-500" />Có đầu việc</span>
            <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-orange-500" />Có thu chi</span>
          </div>
        </section>

        <div className="mt-4 lg:mt-0">
          <AnimatePresence mode="wait" initial={false}>
            {sel ? (
              <motion.div key={sel} className="space-y-4" {...enter()}>
                <div className="flex items-center justify-between px-1">
                  <div>
                    <div className="text-lg font-semibold">{WDF[actDate.getDay()]}</div>
                    <div className="text-sm text-neutral-500">{pad(ad)}/{pad(am)}/{ay}</div>
                  </div>
                  <button onClick={() => setSel(null)} aria-label="Đóng" className={`flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-neutral-800 ${press}`}>
                    <X size={18} />
                  </button>
                </div>
                <motion.section className={card} {...enter(0.05)}>
                  <h2 className="mb-3 font-semibold">Đầu việc trong ngày</h2>
                  <Tasks items={cur.tasks || []} onAdd={api.addT} onToggle={api.togT} onDel={api.delT} />
                </motion.section>
                <motion.section className={card} {...enter(0.12)}>
                  <h2 className="mb-3 font-semibold">Thu & Chi trong ngày</h2>
                  <Money items={cur.money || []} onAdd={api.addM} onDel={api.delM} />
                </motion.section>
              </motion.div>
            ) : (
              <motion.section key="today" className={card} {...enter()}>
                <div className="mb-3 flex items-baseline justify-between">
                  <h2 className="font-semibold">Đầu việc hôm nay</h2>
                  <span className="text-sm text-neutral-500">{pad(now.getDate())}/{pad(now.getMonth() + 1)}</span>
                </div>
                <Tasks items={cur.tasks || []} onAdd={api.addT} onToggle={api.togT} onDel={api.delT} />
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
