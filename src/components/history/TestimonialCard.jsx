const TestimonialCard = ({ testimonio, autor, rol }) => {
  if (!testimonio) return null;

  return (
    <aside className="rounded-lg border border-[#d4e8d9] bg-white p-5 shadow-sm">
      <p className="text-lg leading-relaxed text-[#34443a]">“{testimonio}”</p>
      {(autor || rol) && (
        <div className="mt-4">
          {autor && <p className="font-semibold text-[#1b4332]">{autor}</p>}
          {rol && <p className="text-sm text-[#6b7b70]">{rol}</p>}
        </div>
      )}
    </aside>
  );
};

export default TestimonialCard;
