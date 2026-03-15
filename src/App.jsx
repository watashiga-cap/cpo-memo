import { useState, useMemo, useCallback } from "react";

const DEFAULT_TAGS = ["育児", "仕事", "CPO"];
const MEDIA = ["X", "note", "未分類"];
const ICON_URL = "https://pbs.twimg.com/profile_images/1566900329089683456/KGNK88vI_400x400.jpg";

const TAG_COLORS = {
  "育児": { bg: "#FBEAF0", text: "#72243E", border: "#F4C0D1" },
  "仕事": { bg: "#E6F1FB", text: "#0C447C", border: "#B5D4F4" },
  "CPO": { bg: "#EEEDFE", text: "#3C3489", border: "#CECBF6" },
};
const EXTRA_COLORS = [
  { bg: "#EAF3DE", text: "#27500A", border: "#C0DD97" },
  { bg: "#E1F5EE", text: "#085041", border: "#9FE1CB" },
  { bg: "#FAECE7", text: "#712B13", border: "#F5C4B3" },
  { bg: "#FAEEDA", text: "#633806", border: "#FAC775" },
  { bg: "#FCEBEB", text: "#791F1F", border: "#F7C1C1" },
];
const MEDIA_COLORS = {
  "X": { bg: "#2C2C2A", text: "#fff" },
  "note": { bg: "#41C9B4", text: "#fff" },
  "未分類": { bg: "#D3D1C7", text: "#5F5E5A" },
};

const StarIcon = ({ filled, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "#EF9F27" : "none"} stroke={filled ? "#EF9F27" : "#888780"} strokeWidth="2">
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
  </svg>
);
const PlusIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const XIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
      <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-lg)", padding: "1.5rem 1.25rem", maxWidth: 300, width: "90%", textAlign: "center" }}>
        <p style={{ margin: "0 0 1.25rem", fontSize: 14, lineHeight: 1.6, color: "var(--color-text-primary)" }}>{message}</p>
        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
          <button onClick={onCancel} style={{ flex: 1, padding: "8px 0", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", background: "transparent", color: "var(--color-text-secondary)", fontSize: 13, cursor: "pointer" }}>キャンセル</button>
          <button onClick={onConfirm} style={{ flex: 1, padding: "8px 0", border: "none", borderRadius: "var(--border-radius-md)", background: "#E24B4A", color: "#fff", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>削除する</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [memos, setMemos] = useState([
    { id: 1, text: "子どもの「なんで？」攻撃、実は最高のブレスト素材。好奇心って才能だよね", tags: ["育児", "CPO"], media: "note", fav: true, createdAt: Date.now() - 86400000 },
    { id: 2, text: "会議で場が凍りついたとき、CPOは笑顔で「面白くなってきた」と言える", tags: ["仕事", "CPO"], media: "X", fav: false, createdAt: Date.now() - 3600000 },
    { id: 3, text: "眠れない夜も、朝になれば新しいネタになる", tags: ["育児"], media: "未分類", fav: true, createdAt: Date.now() - 7200000 },
  ]);

  const [allTags, setAllTags] = useState(DEFAULT_TAGS);
  const [tagColorMap, setTagColorMap] = useState({});
  const [newTagInput, setNewTagInput] = useState("");
  const [showTagInput, setShowTagInput] = useState(false);
  const [confirmTag, setConfirmTag] = useState(null);
  const [confirmMemoId, setConfirmMemoId] = useState(null);

  const [text, setText] = useState("");
  const [selTags, setSelTags] = useState([]);
  const [selMedia, setSelMedia] = useState("未分類");
  const [showInput, setShowInput] = useState(false);

  const [filterTag, setFilterTag] = useState(null);
  const [filterMedia, setFilterMedia] = useState(null);
  const [filterFav, setFilterFav] = useState(false);
  const [editId, setEditId] = useState(null);

  const getTagColor = (tag) => TAG_COLORS[tag] || tagColorMap[tag] || EXTRA_COLORS[0];

  const addTag = () => {
    const t = newTagInput.trim();
    if (!t || allTags.includes(t)) { setNewTagInput(""); setShowTagInput(false); return; }
    const color = EXTRA_COLORS[Object.keys(tagColorMap).length % EXTRA_COLORS.length];
    setAllTags(prev => [...prev, t]);
    setTagColorMap(prev => ({ ...prev, [t]: color }));
    setNewTagInput(""); setShowTagInput(false);
  };

  const deleteTag = (tag) => {
    setAllTags(prev => prev.filter(t => t !== tag));
    setTagColorMap(prev => { const n = { ...prev }; delete n[tag]; return n; });
    setMemos(prev => prev.map(m => ({ ...m, tags: m.tags.filter(t => t !== tag) })));
    if (filterTag === tag) setFilterTag(null);
    setConfirmTag(null);
  };

  const save = () => {
    if (!text.trim()) return;
    setMemos(prev => [{ id: Date.now(), text: text.trim(), tags: selTags, media: selMedia, fav: false, createdAt: Date.now() }, ...prev]);
    setText(""); setSelTags([]); setSelMedia("未分類"); setShowInput(false);
  };

  const toggleFav = (id) => setMemos(prev => prev.map(m => m.id === id ? { ...m, fav: !m.fav } : m));
  const deleteMemo = (id) => { setMemos(prev => prev.filter(m => m.id !== id)); setConfirmMemoId(null); };
  const updateMedia = (id, media) => { setMemos(prev => prev.map(m => m.id === id ? { ...m, media } : m)); setEditId(null); };
  const toggleTag = (tag) => setSelTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);

  const filtered = useMemo(() => memos.filter(m => {
    if (filterTag && !m.tags.includes(filterTag)) return false;
    if (filterMedia && m.media !== filterMedia) return false;
    if (filterFav && !m.fav) return false;
    return true;
  }), [memos, filterTag, filterMedia, filterFav]);

  const formatDate = (ts) => {
    const diff = Date.now() - ts;
    if (diff < 60000) return "たった今";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}時間前`;
    const d = new Date(ts); return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.25rem 1rem", fontFamily: "var(--font-sans)", color: "var(--color-text-primary)" }}>

      {confirmTag && (
        <ConfirmDialog
          message={`タグ「${confirmTag}」を削除しますか？\nこのタグが付いたメモからも削除されます。`}
          onConfirm={() => deleteTag(confirmTag)}
          onCancel={() => setConfirmTag(null)}
        />
      )}
      {confirmMemoId && (
        <ConfirmDialog
          message="このメモを削除しますか？"
          onConfirm={() => deleteMemo(confirmMemoId)}
          onCancel={() => setConfirmMemoId(null)}
        />
      )}

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", overflow: "hidden", border: "0.5px solid var(--color-border-secondary)", flexShrink: 0 }}>
            <img src={ICON_URL} alt="seohyang" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 500, lineHeight: 1.3 }}>seohyang</div>
            <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 2, lineHeight: 1.4 }}>スーパー・チーフ・ポジティブ・オフィサー</div>
            <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginTop: 3, lineHeight: 1.5, maxWidth: 260 }}>みんなを明るく照らし、どんなプロジェクトでも前向きに終わらせられる唯一無二の存在</div>
          </div>
        </div>
        <button
          onClick={() => setShowInput(v => !v)}
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", background: showInput ? "var(--color-background-secondary)" : "var(--color-text-primary)", color: showInput ? "var(--color-text-primary)" : "var(--color-background-primary)", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", cursor: "pointer", fontSize: 13, fontWeight: 500, flexShrink: 0 }}
        >
          {showInput ? <XIcon size={14} /> : <PlusIcon size={14} />}
          {showInput ? "閉じる" : "新しいメモ"}
        </button>
      </div>

      {/* Input panel */}
      {showInput && (
        <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-lg)", padding: "1rem", marginBottom: "1.25rem" }}>
          <textarea
            autoFocus value={text} onChange={e => setText(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save(); }}
            placeholder="今日のネタ、ひとことどうぞ..."
            style={{ width: "100%", minHeight: 80, resize: "none", border: "none", outline: "none", fontSize: 15, background: "transparent", color: "var(--color-text-primary)", fontFamily: "var(--font-sans)", boxSizing: "border-box" }}
          />
          <div style={{ borderTop: "0.5px solid var(--color-border-tertiary)", paddingTop: 10, marginTop: 8 }}>
            <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginBottom: 6 }}>タグ</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
              {allTags.map(tag => {
                const c = getTagColor(tag); const on = selTags.includes(tag);
                return <button key={tag} onClick={() => toggleTag(tag)} style={{ padding: "4px 10px", borderRadius: 20, border: `0.5px solid ${on ? c.border : "var(--color-border-tertiary)"}`, background: on ? c.bg : "transparent", color: on ? c.text : "var(--color-text-secondary)", fontSize: 12, cursor: "pointer", fontWeight: on ? 500 : 400 }}>{tag}</button>;
              })}
            </div>
            <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginBottom: 6 }}>媒体</div>
            <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
              {MEDIA.map(m => (
                <button key={m} onClick={() => setSelMedia(m)} style={{ padding: "4px 12px", borderRadius: 20, border: `0.5px solid ${selMedia === m ? "var(--color-border-primary)" : "var(--color-border-tertiary)"}`, background: selMedia === m ? "var(--color-background-secondary)" : "transparent", color: selMedia === m ? "var(--color-text-primary)" : "var(--color-text-secondary)", fontSize: 12, cursor: "pointer", fontWeight: selMedia === m ? 500 : 400 }}>{m}</button>
              ))}
            </div>
            <button onClick={save} disabled={!text.trim()} style={{ width: "100%", padding: "9px", background: text.trim() ? "var(--color-text-primary)" : "var(--color-background-secondary)", color: text.trim() ? "var(--color-background-primary)" : "var(--color-text-tertiary)", border: "none", borderRadius: "var(--border-radius-md)", fontSize: 14, fontWeight: 500, cursor: text.trim() ? "pointer" : "default" }}>
              保存する
            </button>
            <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", textAlign: "center", marginTop: 6 }}>⌘+Enter でも保存</div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          <button onClick={() => setFilterFav(v => !v)} style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", borderRadius: 20, border: `0.5px solid ${filterFav ? "#FAC775" : "var(--color-border-tertiary)"}`, background: filterFav ? "#FAEEDA" : "transparent", color: filterFav ? "#633806" : "var(--color-text-secondary)", fontSize: 12, cursor: "pointer", fontWeight: filterFav ? 500 : 400 }}>
            <StarIcon filled={filterFav} size={13} /> お気に入り
          </button>

          {allTags.map(tag => {
            const c = getTagColor(tag); const on = filterTag === tag;
            return (
              <div key={tag} style={{ display: "flex", alignItems: "center" }}>
                <button onClick={() => setFilterTag(on ? null : tag)} style={{ padding: "5px 10px", borderRadius: "20px 0 0 20px", border: `0.5px solid ${on ? c.border : "var(--color-border-tertiary)"}`, borderRight: "none", background: on ? c.bg : "transparent", color: on ? c.text : "var(--color-text-secondary)", fontSize: 12, cursor: "pointer", fontWeight: on ? 500 : 400 }}>{tag}</button>
                <button onClick={() => setConfirmTag(tag)} style={{ padding: "5px 7px", borderRadius: "0 20px 20px 0", border: `0.5px solid ${on ? c.border : "var(--color-border-tertiary)"}`, background: on ? c.bg : "transparent", color: on ? c.text : "var(--color-text-tertiary)", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center" }}>
                  <XIcon size={10} />
                </button>
              </div>
            );
          })}

          {showTagInput ? (
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <input
                autoFocus value={newTagInput} onChange={e => setNewTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") addTag(); if (e.key === "Escape") { setShowTagInput(false); setNewTagInput(""); } }}
                placeholder="タグ名"
                style={{ padding: "4px 8px", borderRadius: 20, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontSize: 12, outline: "none", width: 72, fontFamily: "var(--font-sans)" }}
              />
              <button onClick={addTag} style={{ padding: "4px 10px", borderRadius: 20, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)", fontSize: 12, cursor: "pointer" }}>追加</button>
              <button onClick={() => { setShowTagInput(false); setNewTagInput(""); }} style={{ padding: "4px 6px", borderRadius: 20, border: "0.5px solid var(--color-border-tertiary)", background: "transparent", color: "var(--color-text-tertiary)", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center" }}><XIcon size={11} /></button>
            </div>
          ) : (
            <button onClick={() => setShowTagInput(true)} style={{ display: "flex", alignItems: "center", gap: 3, padding: "5px 10px", borderRadius: 20, border: "0.5px dashed var(--color-border-secondary)", background: "transparent", color: "var(--color-text-tertiary)", fontSize: 12, cursor: "pointer" }}>
              <PlusIcon size={11} /> タグを追加
            </button>
          )}

          {MEDIA.map(m => (
            <button key={m} onClick={() => setFilterMedia(filterMedia === m ? null : m)} style={{ padding: "5px 10px", borderRadius: 20, border: `0.5px solid ${filterMedia === m ? "var(--color-border-primary)" : "var(--color-border-tertiary)"}`, background: filterMedia === m ? "var(--color-background-secondary)" : "transparent", color: filterMedia === m ? "var(--color-text-primary)" : "var(--color-text-secondary)", fontSize: 12, cursor: "pointer", fontWeight: filterMedia === m ? 500 : 400 }}>{m}</button>
          ))}
        </div>
      </div>

      <div style={{ fontSize: 12, color: "var(--color-text-tertiary)", marginBottom: "0.75rem" }}>{filtered.length} 件</div>

      {/* Memo list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "2rem 0", color: "var(--color-text-tertiary)", fontSize: 14 }}>まだメモがありません</div>
        )}
        {filtered.map(m => (
          <div key={m.id} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "0.875rem 1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, flex: 1, color: "var(--color-text-primary)" }}>{m.text}</p>
              <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                <button onClick={() => toggleFav(m.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: 2, display: "flex" }}><StarIcon filled={m.fav} size={18} /></button>
                <button onClick={() => setConfirmMemoId(m.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: 2, display: "flex", color: "var(--color-text-tertiary)" }}><XIcon size={14} /></button>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
              {m.tags.map(tag => {
                const c = getTagColor(tag);
                return <span key={tag} style={{ padding: "2px 8px", borderRadius: 20, background: c.bg, color: c.text, fontSize: 11, border: `0.5px solid ${c.border}`, fontWeight: 500 }}>{tag}</span>;
              })}
              <div style={{ position: "relative" }}>
                <button onClick={() => setEditId(editId === m.id ? null : m.id)} style={{ padding: "2px 8px", borderRadius: 20, background: MEDIA_COLORS[m.media].bg, color: MEDIA_COLORS[m.media].text, fontSize: 11, border: "none", cursor: "pointer", fontWeight: 500 }}>{m.media}</button>
                {editId === m.id && (
                  <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", zIndex: 10, overflow: "hidden", minWidth: 80 }}>
                    {MEDIA.map(opt => (
                      <button key={opt} onClick={() => updateMedia(m.id, opt)} style={{ display: "block", width: "100%", padding: "7px 12px", background: m.media === opt ? "var(--color-background-secondary)" : "transparent", border: "none", color: "var(--color-text-primary)", fontSize: 12, cursor: "pointer", textAlign: "left" }}>{opt}</button>
                    ))}
                  </div>
                )}
              </div>
              <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--color-text-tertiary)" }}>{formatDate(m.createdAt)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}