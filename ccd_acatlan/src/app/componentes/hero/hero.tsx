
import Image from "next/image";
import "./landing.css";

const services = [
  {
    number: "01",
    icon: "▦",
    title: "Generador de horarios",
    description: "Crea horarios personalizados sin traslapes.",
    
  },
  {
    number: "02",
    icon: "◉",
    title: "Consulta profesores",
    description: "Compara evaluaciones y desempeño docente.",
    
  },
  {
    number: "03",
    icon: "⌑",
    title: "Historial académico",
    description: "Consulta tus créditos y avance curricular.",
   
  },
];

export default function Hero() {
  return (
    <main className="landing">

      {/* ================= NAVBAR ================= */}

      {/* ================= HERO ================= */}

      <section className="hero" id="inicio">

        {/* CONTENIDO PRINCIPAL */}

        <div className="hero-content">

          <div className="hero-intro">

            <span className="hero-label">
              FES ACATLÁN · UNAM
            </span>

            <h1 className="hero-title">
               CCD<strong>Acatlán</strong>
            </h1>

            <p className="hero-description">
              Consulta, planifica y optimiza tu
              trayectoria académica en la
              Facultad de Estudios Superiores Acatlán.
            </p>

            <div className="hero-buttons">

              <a href="/loginPage" className="btn-primary">
                Iniciar sesión <span>→</span>
              </a>

              <a href="/loginPage" className="btn-secondary">
                Conocer plataforma
              </a>

            </div>

          </div>

          {/* SERVICIOS */}

         <div className="hero-services" id="servicios">

            {services.map((service) => (
                <article
                className="service-item"
                key={service.number}
                >
                <div className="service-heading">
                    <span className="service-icon">
                    {service.icon}
                    </span>

                    <span className="service-number">
                    {service.number}
                    </span>
                </div>

                <h3>{service.title}</h3>

                <p>{service.description}</p>
                </article>
            ))}

        </div>

        </div>

        {/* IMAGEN POLIGONAL */}

        <div className="hero-visual">

          <div className="polygon-outline" />

          <div className="image-polygon">

            <Image
              src="/FES1.jpg"
              alt="Instalaciones de la FES Acatlán"
              fill
              priority
              unoptimized
              sizes="(max-width: 760px) 100vw, 48vw"
              className="hero-image"
            />

            <div className="hero-overlay" />

          </div>

          <div className="visual-caption">
            <span className="caption-dot" />
            FES ACATLÁN · UNAM
          </div>

        </div>

        {/* INDICADOR */}

        <span className="hero-index">
          01 / 03
        </span>

      </section>

      {/* ================= SOBRE CCD ================= */}

      <section className="about" id="nosotros">

        <div className="about-content">

          <span className="section-label">
            CCD ACATLÁN
          </span>

          <h2>
            Tu trayectoria académica,
            <span> mejor organizada.</span>
          </h2>

          <p>
            Una plataforma que integra la consulta
            de profesores, la generación de horarios
            y el seguimiento de tu historial académico
            en un solo lugar.
          </p>

          <a href="/loginPage" className="btn-primary">
            Explorar plataforma →
          </a>

        </div>

       

      </section>

      {/* ================= FOOTER ================= */}

      <footer className="footer">

        <a href="/" className="brand">
          <span className="brand-symbol">◇</span>

          <span className="brand-text">
            CCD
            <small>Acatlán</small>
          </span>
        </a>

        <p>
          Una plataforma para la comunidad de FES Acatlán.
        </p>

        <span>
          CCD Acatlán · UNAM
        </span>

      </footer>

    </main>
  );
}
