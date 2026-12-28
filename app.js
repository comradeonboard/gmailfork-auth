(function () {
  "use strict";

  const cfg = window.AUTH_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const signInBtn = $("signInBtn");
  const revokeBtn = $("revokeBtn");
  const statusEl = $("status");
  const setupNotice = $("setupNotice");
  const accountPanel = $("accountPanel");
  const accountEmail = $("accountEmail");
  const scopeList = $("scopeList");

  const gmailPanel = $("gmailPanel");
  const gmailBtn = $("gmailBtn");
  const gmailResult = $("gmailResult");

  // Access token stays in memory only; never written to localStorage or sent anywhere
  // except Google's own userinfo and Gmail API endpoints.
  let accessToken = null;
  let tokenClient = null;

  const isPlaceholder = !cfg.clientId || cfg.clientId.startsWith("YOUR_GOOGLE");
  if (isPlaceholder || location.protocol === "file:") {
    setupNotice.hidden = false;
  }

  function showStatus(message, ok = false) {
    statusEl.textContent = message;
    statusEl.className = "status" + (ok ? " ok" : "");
    statusEl.hidden = false;
  }

  function clearStatus() {
    statusEl.hidden = true;
    statusEl.textContent = "";
  }

  function describeError(error) {
    const code = typeof error === "string" ? error : error && (error.error || error.message);
    switch (code) {
      case "access_denied": return "You cancelled or denied the permission request.";
      case "popup_closed": return "The Google sign-in window was closed before completing.";
      case "popup_failed_to_open": return "Could not open the Google sign-in window. Allow popups and retry.";
      case "invalid_client":
      case "unauthorized_client": return "The OAuth client ID or authorized JavaScript origin is not configured correctly.";
      case "access_token_expired": return "Your session expired. Please sign in again.";
      default: return code ? "Google sign-in failed: " + code : "Google sign-in failed. Please try again.";
    }
  }

  function resetAccount() {
    accessToken = null;
    accountPanel.hidden = true;
    accountEmail.textContent = "";
    scopeList.textContent = "";
    gmailPanel.hidden = true;
    gmailResult.textContent = "";
    signInBtn.disabled = isPlaceholder || !window.google;
    signInBtn.querySelector("span").textContent = "Continue with Google";
  }

  async function loadProfile(token) {
    const response = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: "Bearer " + token }
    });
    if (!response.ok) throw new Error("Could not read account details (" + response.status + ")");
    return response.json();
  }

  function handleTokenResponse(resp) {
    if (resp.error || !resp.access_token) {
      resetAccount();
      showStatus(describeError(resp.error || resp));
      return;
    }
    accessToken = resp.access_token;

    loadProfile(accessToken)
      .then((profile) => {
        const granted = resp.scope || (cfg.baseScopes.concat(cfg.extraScopes || [])).join(" ");
        accountEmail.textContent = profile.email || "Google account";
        scopeList.textContent = "Granted scopes: " + granted;
        gmailPanel.hidden = !/(gmail\.readonly|gmail\.modify|auth\/gmail)\b/.test(granted);
        accountPanel.hidden = false;
        signInBtn.querySelector("span").textContent = "Switch account";
        showStatus("Signed in successfully. Only the scopes shown below were granted.", true);
      })
      .catch((err) => {
        resetAccount();
        showStatus(err.message);
      });
  }

  function initGoogle() {
    if (isPlaceholder || !window.google || !window.google.accounts || !window.google.accounts.oauth2) return;
    const scopes = (cfg.baseScopes || []).concat(cfg.extraScopes || []).join(" ");
    try {
      tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: cfg.clientId,
        scope: scopes,
        include_granted_scopes: true,
        callback: handleTokenResponse,
        error_callback: (err) => showStatus(describeError(err))
      });
      signInBtn.disabled = false;
      clearStatus();
    } catch (err) {
      showStatus("Could not initialize Google sign-in: " + err.message);
    }
  }

  signInBtn.addEventListener("click", () => {
    if (!tokenClient) return;
    clearStatus();
    try {
      tokenClient.requestAccessToken({ prompt: accessToken ? "consent" : "" });
    } catch (err) {
      showStatus(describeError(err));
    }
  });

  gmailBtn.addEventListener("click", async () => {
    if (!accessToken) return;
    gmailResult.textContent = "Calling Gmail API…";
    try {
      const response = await fetch(
        "https://gmail.googleapis.com/gmail/v1/users/me/labels/UNREAD",
        { headers: { Authorization: "Bearer " + accessToken } }
      );
      if (!response.ok) {
        if (response.status === 401) {
          gmailResult.textContent = "Token expired. Click 'Switch account' to sign in again.";
        } else if (response.status === 403) {
          gmailResult.textContent = "Gmail API access denied (403). Check that Gmail API is enabled and the account is a Test user.";
        } else {
          gmailResult.textContent = "Gmail API error (" + response.status + ").";
        }
        return;
      }
      const label = await response.json();
      gmailResult.textContent = "Unread messages: " + (label.messagesUnread ?? 0) +
        " (threads: " + (label.threadsUnread ?? 0) + ") — fetched live from Gmail API.";
    } catch (err) {
      gmailResult.textContent = "Request failed: " + err.message;
    }
  });

  revokeBtn.addEventListener("click", () => {
    if (!accessToken) {
      resetAccount();
      return;
    }
    const token = accessToken;
    if (window.google && window.google.accounts && window.google.accounts.oauth2) {
      window.google.accounts.oauth2.revoke(token, () => {
        resetAccount();
        showStatus("Access revoked.", true);
      });
    } else {
      fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(token), { method: "POST" })
        .finally(() => {
          resetAccount();
          showStatus("Access revoked.", true);
        });
    }
  });

  // Google Identity Services loads asynchronously.
  if (window.google && window.google.accounts && window.google.accounts.oauth2) {
    initGoogle();
  } else {
    window.addEventListener("load", initGoogle);
  }
})();
