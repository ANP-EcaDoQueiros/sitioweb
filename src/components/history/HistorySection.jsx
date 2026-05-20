import TestimonialCard from "./TestimonialCard.jsx";

const HistorySection = ({ section, index }) => {
  const imageOnLeft = index % 2 === 1;
  const columns = imageOnLeft
    ? "md:grid-cols-[minmax(220px,40%)_minmax(0,60%)]"
    : "md:grid-cols-[minmax(0,60%)_minmax(220px,40%)]";

  return (
    <section className={`grid grid-cols-1 ${columns} gap-5 md:gap-5 items-center`}>
      <div className={`min-w-0 ${imageOnLeft ? "md:order-2" : ""}`}>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#2d6a4f]">
          Historia {String(index + 1).padStart(2, "0")}
        </p>
        <h2 className="text-2xl md:text-3xl font-bold text-[#1b4332]">{section.titulo}</h2>
        <p className="mt-3 max-w-prose text-base leading-relaxed text-[#43534a]">{section.historia}</p>
        <div className="mt-4 max-w-prose">
          <TestimonialCard testimonio={section.testimonio} autor={section.autor} rol={section.rol} />
        </div>
      </div>
      <div className={`flex w-full items-center justify-center self-center ${imageOnLeft ? "md:order-1" : ""}`}>
        {section.imagen ? (
          <img
            src={section.imagen}
            alt={section.imageAlt}
            className="h-[220px] w-full rounded-lg object-cover shadow-md md:h-[255px] md:max-h-[255px]"
            loading="lazy"
          />
        ) : (
          <div className="h-[220px] w-full rounded-lg bg-[#f7fbf5] md:h-[255px] md:max-h-[255px]" />
        )}
      </div>
    </section>
  );
};

export default HistorySection;
