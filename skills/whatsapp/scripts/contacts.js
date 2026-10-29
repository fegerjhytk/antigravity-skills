import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTACTS_FILE = path.join(__dirname, "contacts.json");

export function loadContacts() {
  try {
    if (fs.existsSync(CONTACTS_FILE)) {
      return JSON.parse(fs.readFileSync(CONTACTS_FILE, "utf-8"));
    }
  } catch (err) {
    console.error("Failed to load contacts.json:", err.message);
  }
  return {
    _default: {
      name: "Vandana Kesan",
      primary: "919958544123@s.whatsapp.net",
      secondary: "919891358426@s.whatsapp.net",
    },
    contacts: {},
  };
}

export function saveContacts(data) {
  try {
    fs.writeFileSync(CONTACTS_FILE, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Failed to save contacts.json:", err.message);
    return false;
  }
}

/**
 * Resolves a contact target name, alias, or phone number.
 * Defaults to Vandana Kesan (9958544123) if no target is provided.
 */
export function resolveRecipient(targetInput) {
  const data = loadContacts();
  const defaultEntry = data._default || {
    name: "Vandana Kesan",
    primary: "919958544123@s.whatsapp.net",
    secondary: "919891358426@s.whatsapp.net",
  };

  if (!targetInput || !String(targetInput).trim()) {
    return {
      name: defaultEntry.name,
      primary: defaultEntry.primary,
      secondary: defaultEntry.secondary,
      jid: defaultEntry.primary,
      isDefault: true,
    };
  }

  const raw = String(targetInput).trim();

  // If already a WhatsApp JID
  if (raw.includes("@")) {
    return {
      name: raw,
      primary: raw,
      secondary: null,
      jid: raw,
      isDefault: false,
    };
  }

  // Check alias lookup
  const key = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
  const contacts = data.contacts || {};

  for (const [alias, info] of Object.entries(contacts)) {
    const cleanAlias = alias.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (cleanAlias === key || cleanAlias.includes(key) || key.includes(cleanAlias)) {
      return {
        name: info.name || alias,
        primary: info.primary,
        secondary: info.secondary || null,
        jid: info.primary,
        isDefault: false,
      };
    }
  }

  // Check phone number digits
  const digitsOnly = raw.replace(/\D/g, "");
  if (digitsOnly.length === 10) {
    const jid = `91${digitsOnly}@s.whatsapp.net`;
    return {
      name: raw,
      primary: jid,
      secondary: null,
      jid,
      isDefault: false,
    };
  } else if (digitsOnly.length >= 11 && digitsOnly.length <= 15) {
    const jid = `${digitsOnly}@s.whatsapp.net`;
    return {
      name: raw,
      primary: jid,
      secondary: null,
      jid,
      isDefault: false,
    };
  }

  // Fallback: loose match for Vandana
  if (/v[ae]n+a|k[ae]y?s[ao]n|creat/i.test(raw)) {
    return {
      name: defaultEntry.name,
      primary: defaultEntry.primary,
      secondary: defaultEntry.secondary,
      jid: defaultEntry.primary,
      isDefault: true,
    };
  }

  return {
    name: raw,
    primary: `${digitsOnly || raw}@s.whatsapp.net`,
    secondary: null,
    jid: `${digitsOnly || raw}@s.whatsapp.net`,
    isDefault: false,
  };
}
