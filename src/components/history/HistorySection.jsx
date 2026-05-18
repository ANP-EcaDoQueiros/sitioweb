import TestimonialCard from "./TestimonialCard.jsx";

const HistorySection = ({ section, index }) => {
  const imageFirst = index % 2 === 1;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
      <div className={imageFirst ? "lg:order-2" : ""}>
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[#2d6a4f]">
          Historia {String(index + 1).padStart(2, "0")}
        </p>
        <h2 className="text-3xl md:text-4xl font-bold text-[#1b4332]">{section.titulo}</h2>
        <p className="mt-5 max-w-prose text-lg leading-relaxed text-[#43534a]">{section.historia}</p>
        <div className="mt-6 max-w-prose">
          <TestimonialCard testimonio={section.testimonio} autor={section.autor} rol={section.rol} />
        </div>
      </div>
      <div className={imageFirst ? "lg:order-1" : ""}>
        <img
          src={section.imagen}
          alt={section.imageAlt}
          className="h-[300px] md:h-[420px] w-full rounded-lg object-cover shadow-md"
          loading="lazy"
        />
      </div>
    </section>
  );
};

export default HistorySection;
