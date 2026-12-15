// Contact section and form text, from content.json.
import content from "./content.json";

export const CONTACT = content.contact;

/** Same checks as the prototype. Returns { name, email, message } -> true when valid. */
export function validateContact({ name, email, message }) {
  return {
    name: name.trim().length > 1,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    message: message.trim().length >= 20,
  };
}
