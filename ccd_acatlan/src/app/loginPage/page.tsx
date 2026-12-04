
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

import {
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Mail,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowLeft,
} from "lucide-react";

import "./login.css";

type ModalType = "recovery" | "google" | "success" | null;

const INSTITUTIONAL_DOMAIN = "@pcpuma.acatlan.unam.mx";

function GoogleMark() {
  return (
    <svg className="google-mark" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z" />
      <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.8 1.2-4.1 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z" />
      <path fill="#FBBC05" d="M12.8 27.8a12 12 0 0 1 0-7.6V15H5.9a20 20 0 0 0 0 18Z" />
      <path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6.1 29.5 4 24 4A20 20 0 0 0 5.9 15l6.9 5.2c1.6-4.7 6-8.1 11.2-8.1Z" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(false);

  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");

  const [modal, setModal] = useState<ModalType>(null);
  const [recoveryEmail, setRecoveryEmail] = useState("");

  const [message, setMessage] = useState("");

  // Simulacion visual de inicio de sesion
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!account.trim() || !password.trim()) {
      setMessage("Completa todos los campos para continuar.");
      return;
    }

    const institutionalEmail = account.trim().toLowerCase();

    if (!institutionalEmail.endsWith(INSTITUTIONAL_DOMAIN)) {
      setMessage("Debes utilizar tu correo institucional @pcpuma.acatlan.unam.mx.");
      return;
    }

    setMessage("");
    router.push("/dashboard");
  };

  // Simulacion de Google
  const handleGoogleLogin = () => {
    router.push("/dashboard");
  };

  // Simulacion de recuperacion
  const handleRecovery = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!recoveryEmail.trim()) return;

    setModal(null);
    setMessage("Solicitud de recuperacion simulada correctamente.");
  };

  const closeModal = () => {
    setModal(null);
    setRecoveryEmail("");
  };

  return (
    <main className="login-page">

      {/* ==================================
          PANEL INSTITUCIONAL
      ================================== */}

      <section className="login-visual">
        <Image
          src="/FES2.jpg"
          alt="Instalaciones de la FES Acatlan"
          fill
          priority
          sizes="46vw"
          className="visual-background"
        />

        <div className="visual-overlay" />

        <div className="visual-decoration decoration-one" />
        <div className="visual-decoration decoration-two" />

        

        {/* CONTENIDO */}

        <div className="visual-content">

          <span className="visual-label">
            UNIVERSIDAD NACIONAL AUTONOMA DE MEXICO
          </span>

          <h2>
            La solución para inicios de 
            <span> semestre.</span>
          </h2>


          <div className="visual-message">
            <span className="message-line" />

            <span>
              Una mejor forma de organizar tu vida universitaria.
            </span>
          </div>

        </div>

        {/* PIE */}

        <div className="visual-footer">
          <ShieldCheck size={17} />
          <span>FES ACATLAN · UNAM</span>
        </div>


      </section>


      {/* ==================================
          PANEL DE AUTENTICACION
      ================================== */}

      <section className="login-form-section">

        <Link href="/" className="mobile-back">
          <ArrowLeft size={17} />
          Regresar al inicio
        </Link>

        <div className="login-container">

          {/* LOGOTIPO */}

          


          {/* ENCABEZADO */}

          <div className="login-heading">

            <span className="login-eyebrow">
              BIENVENIDO A CCD ACATLAN
            </span>

            <h1>Iniciar sesión</h1>

            <p>
              Accede a tu cuenta para continuar
              con tu trayectoria académica.
            </p>

          </div>


          {/* FORMULARIO */}

          <form
            className="login-form"
            onSubmit={handleSubmit}
          >

            {/* NUMERO DE CUENTA */}

            <div className="form-group">

              <label htmlFor="account">
                Correo institucional
              </label>

              <div className="input-wrapper">

                <UserRound
                  className="input-icon"
                  size={19}
                />

                <input
                  id="account"
                  name="account"
                  type="email"
                  placeholder="usuario@pcpuma.acatlan.unam.mx"
                  autoComplete="username"
                  value={account}
                  onChange={(event) => setAccount(event.target.value)}
                  required
                />

              </div>

            </div>


            {/* CONTRASEÑA */}

            <div className="form-group">

              <label htmlFor="password">
                Contraseña
              </label>

              <div className="input-wrapper">

                <LockKeyhole
                  className="input-icon"
                  size={19}
                />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Ingresa tu contraseña"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />
                  }
                </button>

              </div>

            </div>


            {/* OPCIONES */}

            <div className="login-options">

              <label className="remember-option">

                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(event) =>
                    setRememberSession(event.target.checked)
                  }
                />

                <span>Recordar sesión</span>

              </label>

              <button
                type="button"
                className="recovery-link"
                onClick={() => {
                  setMessage("");
                  setModal("recovery");
                }}
              >
                ¿Olvidaste tu contraseña?
              </button>

            </div>


            {/* MENSAJE */}

            {message && (
              <div className="login-message">
                <AlertCircle size={17} />
                <span>{message}</span>
              </div>
            )}


            {/* BOTON PRINCIPAL */}

            <button
              type="submit"
              className="login-submit"
            >
              <span>Entrar</span>
              <ArrowRight size={19} />
            </button>

          </form>


          {/* SEPARADOR */}

          <div className="login-divider">
            <span />
            <p>o continúa con</p>
            <span />
          </div>


          {/* GOOGLE */}

          <button
            type="button"
            className="google-login"
            onClick={handleGoogleLogin}
          >

            <GoogleMark />

            <span>Continuar con Google (UNAM)</span>

          </button>


        

        </div>


        {/* COPYRIGHT */}

        <div className="login-copyright">
          © CCD Acatlan · FES Acatlan · UNAM
        </div>

      </section>


      {/* ==================================
          MODALES DE DEMOSTRACION
      ================================== */}

      {modal && (
        <div className="modal-backdrop" onClick={closeModal}>

          <div
            className="login-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <button
              type="button"
              className="modal-close"
              onClick={closeModal}
              aria-label="Cerrar ventana"
            >
              <X size={19} />
            </button>


            {/* RECUPERACION */}

            {modal === "recovery" && (
              <>
                <div className="modal-icon">
                  <Mail size={27} />
                </div>

                <h2>Recuperar contraseña</h2>

                <p>
                  Ingresa tu correo institucional para
                  simular el proceso de recuperación.
                </p>

                <form
                  className="recovery-form"
                  onSubmit={handleRecovery}
                >

                  <input
                    type="email"
                    placeholder="usuario@pcpuma.acatlan.unam.mx"
                    value={recoveryEmail}
                    onChange={(event) =>
                      setRecoveryEmail(event.target.value)
                    }
                    required
                  />

                  <button type="submit" className="modal-primary">
                    Continuar
                    <ArrowRight size={17} />
                  </button>

                </form>
              </>
            )}


            {/* GOOGLE */}

            {modal === "google" && (
              <>
                <div className="modal-icon google-modal-icon">
                  <GoogleMark />
                </div>

                <h2>Acceso con Google</h2>

                <p>
                  Aquí se mostraría el proceso de selección
                  de tu cuenta institucional de Google.
                </p>

                <div className="simulation-tag">
                  <CheckCircle2 size={16} />
                  Vista de demostración
                </div>

                <button
                  type="button"
                  className="modal-primary"
                  onClick={closeModal}
                >
                  Entendido
                </button>
              </>
            )}


            {/* ACCESO SIMULADO */}

            {modal === "success" && (
              <>
                <div className="modal-icon success-icon">
                  <CheckCircle2 size={29} />
                </div>

                <h2>¡Bienvenido a CCD!</h2>

                <p>
                  Inicio de sesión simulado correctamente.
                  Esta demostración no valida tus credenciales.
                </p>

                <div className="simulation-tag">
                  <CheckCircle2 size={16} />
                  Acceso de demostración
                </div>

                <button
                  type="button"
                  className="modal-primary"
                  onClick={closeModal}
                >
                  Continuar
                  <ArrowRight size={17} />
                </button>
              </>
            )}

          </div>

        </div>
      )}

    </main>
  );
}
