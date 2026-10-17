#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const contactsPath = path.join(__dirname, "contacts.json");

const name = process.argv[2];
const phone = process.argv[3];

if (!name || !phone) {
  console.error("Usage: node add_contact.js <name> <phone_with_country_code>");
  process.exit(1);
}

let contacts = {};
if (fs.existsSync(contactsPath)) {
  try {
    contacts = JSON.parse(fs.readFileSync(contactsPath, "utf-8"));
  } catch (e) {}
}

const cleanedPhone = phone.includes("@") ? phone.trim() : phone.replace(/\D/g, "");
contacts[name.trim().toLowerCase()] = cleanedPhone;

fs.writeFileSync(contactsPath, JSON.stringify(contacts, null, 2), "utf-8");
console.log(JSON.stringify({ success: true, name: name.trim(), phone: cleanedPhone }));
