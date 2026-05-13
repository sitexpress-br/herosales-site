import { motion } from "framer-motion";
import { ArrowDown, ArrowRight } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import heroImage from "@/assets/hero-bg.webp";
import heroIllustration from "@/assets/hero-clinic-transparent-v3.webp";
import client1 from "@/assets/clients/client-1.avif";
import client2 from "@/assets/clients/client-2.avif";
import client4 from "@/assets/clients/client-4.avif";
import client5 from "@/assets/clients/client-5.avif";
import client7 from "@/assets/clients/client-7.webp";
import client8 from "@/assets/clients/client-8.webp";
import client9 from "@/assets/clients/client-9.webp";
import client10 from "@/assets/clients/client-10.webp";
import client12 from "@/assets/clients/client-12.webp";
import client13 from "@/assets/clients/client-13.webp";
import client14 from "@/assets/clients/client-14.webp";
import {
  fadeInUp,
  slideInRight,
  staggerContainer,
  staggerItem,
  badgeVariants,
} from "@/lib/animations";

const clientAvatars = [client1, client2, client4, client5, client7, client8, client9, client10, client12, client13, client14];

export const Hero = () => {
  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat overflow-hidden"
      style={{ backgroundImage: `url(${heroImage})` }}
    >
      {/* Camada 1: vinheta navy forte à esquerda → transparente à direita */}
      <div className="absolute inset-0 bg-gradient-to-r from-secondary/95 via-secondary/80 to-transparent" />
      {/* Camada 1b: reforço diagonal inferior-esquerdo (legibilidade do social proof) */}
      <div className="absolute inset-0 bg-gradient-to-tr from-secondary/85 via-secondary/30 to-transparent pointer-events-none" />
      {/* Camada 2: vinheta vertical leve em cima/baixo para profundidade */}
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/30 via-transparent to-secondary/40 pointer-events-none" />
      {/* Camada 3: wash lavanda suave em toda a Hero */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-lavender/8 to-lavender/15 pointer-events-none" />
      {/* Camada 4: spotlight luminoso lavanda/branco no lado direito */}
      <div
        aria-hidden="true"
        className="absolute right-0 top-0 bottom-0 w-3/5 bg-[radial-gradient(circle_at_55%_50%,rgba(221,214,254,0.5),rgba(196,181,253,0.15)_45%,transparent_75%)] pointer-events-none"
      />
      {/* Camada 5: halo branco quente atrás do centro da imagem */}
      <div
        aria-hidden="true"
        className="absolute right-[5%] top-[15%] w-[55%] h-[70%] bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.16),transparent_65%)] pointer-events-none blur-2xl"
      />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-6 py-32">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-4 items-center">
          {/* Left column — Texto */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="lg:col-span-5"
          >
            {/* Badge */}
            <motion.div variants={badgeVariants}>
              <Badge variant="gold" className="mb-6 text-sm px-4 py-2">
                Plataforma Completa para Clínicas e Profissionais da Saúde
              </Badge>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={fadeInUp}
              className="font-display text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-white leading-tight mb-6"
            >
              Pare de Perder Pacientes.{" "}
              <em className="text-primary italic">
                Automatize Suas Vendas com a Hero Sales.
              </em>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              variants={fadeInUp}
              className="text-base md:text-lg text-white/80 mb-10 max-w-2xl leading-relaxed"
            >
              CRM, funis de vendas, agendamento, automação e IA — tudo
              em uma única plataforma feita para clínicas, médicos e profissionais
              liberais lotarem suas agendas.
            </motion.p>

            {/* CTAs */}
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 mb-12">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto"
              >
                <Button
                  variant="gold"
                  size="xl"
                  onClick={() => scrollToSection("#contato")}
                  className="group shadow-gold w-full sm:w-auto"
                >
                  Testar Grátis Agora
                  <ArrowRight
                    size={20}
                    weight="bold"
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </Button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto"
              >
                <Button
                  variant="glass"
                  size="xl"
                  onClick={() => scrollToSection("#projetos")}
                  className="w-full sm:w-auto"
                >
                  Ver Demonstração
                </Button>
              </motion.div>
            </motion.div>

            {/* Social Proof */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="flex items-center gap-4 text-white/70"
            >
              <motion.div variants={staggerItem} className="flex -space-x-2.5">
                {clientAvatars.map((avatar, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8 + i * 0.07, type: "spring", stiffness: 200 }}
                    className="w-9 h-9 rounded-full border-2 border-secondary overflow-hidden"
                  >
                    <img
                      src={avatar}
                      alt={`Cliente ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                ))}
              </motion.div>
              <motion.p
                variants={staggerItem}
                className="text-sm"
              >
                <span className="text-primary font-semibold">+150 profissionais</span>{" "}
                já usam a Hero Sales
              </motion.p>
            </motion.div>
          </motion.div>

          {/* Right column — PNG transparente animado via CSS / Framer Motion */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={slideInRight}
            className="lg:col-span-7 hidden md:block"
          >
            <div className="relative lg:scale-[1.32] xl:scale-[1.38] lg:-mr-8 xl:-mr-14 lg:translate-x-2 xl:translate-x-4">
              {/* Brilho UM atrás da ilustração — grande, suave, pulsante */}
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 -m-16 rounded-full bg-[radial-gradient(circle_at_center,rgba(221,214,254,0.65),rgba(196,181,253,0.35)_40%,rgba(110,91,187,0.15)_70%,transparent_90%)] blur-2xl pointer-events-none"
                animate={{ opacity: [0.7, 1, 0.7], scale: [1, 1.08, 1] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Partículas decorativas — pontos luminosos pulsantes amplificados */}
              <motion.div
                aria-hidden="true"
                className="absolute top-[10%] left-[6%] w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_22px_rgba(255,255,255,1),0_0_44px_rgba(196,181,253,0.8)]"
                animate={{ y: [0, -22, 0], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                aria-hidden="true"
                className="absolute top-[18%] right-[4%] w-2 h-2 rounded-full bg-purple-100 shadow-[0_0_18px_rgba(221,214,254,1),0_0_36px_rgba(196,181,253,0.7)]"
                animate={{ y: [0, -18, 0], opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
              />
              <motion.div
                aria-hidden="true"
                className="absolute bottom-[14%] left-[10%] w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_14px_rgba(255,255,255,0.95),0_0_28px_rgba(196,181,253,0.65)]"
                animate={{ y: [0, -14, 0], opacity: [0.4, 0.95, 0.4] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              />
              <motion.div
                aria-hidden="true"
                className="absolute bottom-[22%] right-[10%] w-2 h-2 rounded-full bg-purple-100 shadow-[0_0_16px_rgba(221,214,254,1),0_0_32px_rgba(196,181,253,0.7)]"
                animate={{ y: [0, -16, 0], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              />
              {/* Partículas extras para densidade */}
              <motion.div
                aria-hidden="true"
                className="absolute top-[35%] left-[2%] w-1 h-1 rounded-full bg-white/90 shadow-[0_0_10px_rgba(255,255,255,0.9)]"
                animate={{ y: [0, -10, 0], opacity: [0.3, 0.85, 0.3] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1.8 }}
              />
              <motion.div
                aria-hidden="true"
                className="absolute top-[55%] right-[1%] w-1 h-1 rounded-full bg-white/85 shadow-[0_0_8px_rgba(255,255,255,0.85)]"
                animate={{ y: [0, -8, 0], opacity: [0.4, 0.9, 0.4] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.9 }}
              />

              {/* Ilustração principal — flutua + tilta */}
              <motion.img
                src={heroIllustration}
                alt="Plataforma Hero Sales — dashboard e automação para clínicas"
                draggable={false}
                className="relative w-full h-auto block select-none will-change-transform"
                animate={{ y: [0, -14, 0], rotate: [-0.6, 0.6, -0.6] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        onClick={() => scrollToSection("#clientes")}
        className="hidden sm:flex absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 hover:text-white transition-colors flex-col items-center gap-2"
      >
        <span className="text-xs font-medium uppercase tracking-widest">Continue navegando</span>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown size={32} weight="bold" />
        </motion.div>
      </motion.button>
    </section>
  );
};
