
/* =================================
   INNOVAFRICA - AUTHENTIFICATION
   ================================= */

// 1. CONFIGURATION SUPABASE
const SUPABASE_URL =  "https://kdrkrewsldpqzhgxvvra.supabase.co/rest/v1/"
const SUPABASE_KEY = "sb_publishable_EYRcB-enxYPT5kIhfIUJRQ_KN1lD-za";

// 2. CHARGEMENT DE SUPABASE
const sdk = document.createElement("script");
sdk.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

sdk.onload = initializeInnovafrica;
document.head.appendChild(sdk);

function initializeInnovafrica() {
  const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  // 3. CRÉATION DE L'INTERFACE
  const style = document.createElement("style");
  style.textContent = `
    .auth-overlay {
      position:fixed; inset:0; z-index:9999;
      background:#071b35dd; display:none;
      align-items:center; justify-content:center;
      padding:15px;
    }
    .auth-box {
      background:white; width:100%; max-width:420px;
      padding:25px; border-radius:16px;
      font-family:Arial,sans-serif;
    }
    .auth-box h2 {color:#071b35;margin-bottom:8px}
    .auth-box p {color:#77869a;font-size:13px;margin-bottom:18px}
    .auth-box input,.auth-box select {
      width:100%;padding:13px;margin:7px 0;
      border:1px solid #dce4ed;border-radius:8px;
      font-size:14px;background:white;
    }
    .auth-submit {
      width:100%;padding:13px;margin-top:12px;
      background:#12b886;color:white;border:0;
      border-radius:8px;font-weight:bold;font-size:15px;
    }
    .auth-switch {
      border:0;background:none;color:#07875e;
      margin-top:15px;cursor:pointer;
    }
    .auth-close {
      float:right;border:0;background:none;
      font-size:22px;cursor:pointer;
    }
    #authMessage {font-size:13px;margin-top:12px}
  `;
  document.head.appendChild(style);

  const overlay = document.createElement("div");
  overlay.className = "auth-overlay";
  overlay.id = "authOverlay";

  overlay.innerHTML = `
    <div class="auth-box">
      <button class="auth-close" id="authClose">×</button>
      <h2>INNOVA<span style="color:#12b886">FRICA</span></h2>
      <p id="authSubtitle">Rejoignez notre communauté entrepreneuriale.</p>

      <form id="authForm">
        <div id="nameField" style="display:none">
          <input id="fullName" placeholder="Nom complet">
        </div>

        <div id="countryField" style="display:none">
          <input id="country" placeholder="Votre pays">
        </div>

        <div id="typeField" style="display:none">
          <select id="profileType">
            <option value="">Type de profil</option>
            <option value="Innovateur">Innovateur</option>
            <option value="Entrepreneur">Entrepreneur</option>
            <option value="Investisseur">Investisseur</option>
            <option value="Partenaire">Partenaire</option>
            <option value="Expert">Expert / Mentor</option>
            <option value="Entreprise">Entreprise</option>
            <option value="Institution">Institution</option>
          </select>
        </div>

        <input id="email" type="email"
          placeholder="Adresse e-mail" required>

        <input id="password" type="password"
          placeholder="Mot de passe (8 caractères minimum)"
          minlength="8" required>

        <button class="auth-submit" id="submitButton">
          Se connecter
        </button>
      </form>

      <div id="authMessage"></div>

      <button class="auth-switch" id="authSwitch">
        Créer un compte
      </button>
    </div>
  `;

  document.body.appendChild(overlay);

  let mode = "login";

  function openAuth() {
    overlay.style.display = "flex";
  }

  function closeAuth() {
    overlay.style.display = "none";
  }

  function setMode(nextMode) {
    mode = nextMode;
    const signup = mode === "signup";

    document.getElementById("nameField").style.display =
      signup ? "block" : "none";
    document.getElementById("countryField").style.display =
      signup ? "block" : "none";
    document.getElementById("typeField").style.display =
      signup ? "block" : "none";

    document.getElementById("fullName").required = signup;
    document.getElementById("country").required = signup;
    document.getElementById("profileType").required = signup;

    document.getElementById("authSubtitle").textContent =
      signup ? "Créez votre compte INNOVAFRICA." :
      "Connectez-vous à votre espace.";

    document.getElementById("submitButton").textContent =
      signup ? "Créer mon compte" : "Se connecter";

    document.getElementById("authSwitch").textContent =
      signup ? "J'ai déjà un compte" : "Créer un compte";

    document.getElementById("authMessage").textContent = "";
  }

  document.getElementById("authSwitch").onclick = () => {
    setMode(mode === "login" ? "signup" : "login");
  };

  document.getElementById("authClose").onclick = closeAuth;

  overlay.addEventListener("click", event => {
    if (event.target === overlay) closeAuth();
  });

  // 4. OUVERTURE DU FORMULAIRE
  const joinButton = document.querySelector(".header-btn");

  if (joinButton) {
    joinButton.addEventListener("click", event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      openAuth();
    }, true);
  }

  // 5. INSCRIPTION ET CONNEXION
  document.getElementById("authForm").onsubmit =
    async function(event) {
      event.preventDefault();

      const message = document.getElementById("authMessage");
      const submit = document.getElementById("submitButton");

      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;

      message.style.color = "#77869a";
      message.textContent = "Veuillez patienter...";
      submit.disabled = true;

      try {
        if (mode === "signup") {
          const fullName =
            document.getElementById("fullName").value.trim();
          const country =
            document.getElementById("country").value.trim();
          const profileType =
            document.getElementById("profileType").value;

          const { data, error } = await client.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: fullName,
                country: country,
                profile_type: profileType
              }
            }
          });

          if (error) throw error;

          if (data.session) {
            message.style.color = "#07875e";
            message.textContent =
              "Compte créé ! Bienvenue sur INNOVAFRICA.";
          } else {
            message.style.color = "#07875e";
            message.textContent =
              "Inscription réussie ! Vérifiez votre e-mail pour confirmer votre compte.";
          }

        } else {
          const { error } = await client.auth.signInWithPassword({
            email,
            password
          });

          if (error) throw error;

          message.style.color = "#07875e";
          message.textContent = "Connexion réussie !";
          setTimeout(closeAuth, 1200);
        }

      } catch (error) {
        message.style.color = "#d63031";
        message.textContent = error.message;
      } finally {
        submit.disabled = false;
      }
    };

  // 6. VÉRIFICATION DE LA SESSION
  client.auth.getSession().then(({ data }) => {
    if (data.session) {
      console.log("Membre connecté :", data.session.user.email);
    }
  });

  console.log("INNOVAFRICA connecté à Supabase.");
}

