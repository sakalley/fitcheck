function TagGroup({ label, items, kind }) {
  if (!items.length) return null;
  return (
    <div className="tag-block">
      <div className="tag-label">{label}</div>
      <div className="tag-group">
        {items.map((t) => (
          <span key={t} className={`tag ${kind}`}>{t}</span>
        ))}
      </div>
    </div>
  );
}

// Note: React escapes these strings when rendering. The original single-file
// prototype built HTML with innerHTML, which would have run any <script> or
// markup the model (or a pasted JD) produced. That is an XSS risk React removes.
export default function KeywordTags({ matches, partials, gaps }) {
  return (
    <>
      <TagGroup label="Clearly evidenced" items={matches} kind="match" />
      <TagGroup label="Related or transferable" items={partials} kind="partial" />
      <TagGroup label="Gaps to address" items={gaps} kind="gap" />
    </>
  );
}
