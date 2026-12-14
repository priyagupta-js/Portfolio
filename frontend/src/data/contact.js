// Contact section and form.
export const CONTACT = {
  heading: "Let's ship something.",
  lede: "Hiring for a role or planning a project? Send a message and I'll reply within two working days.",
  intents: [
    { value: "role", label: "A full-time role" },
    { value: "project", label: "A freelance project" },
    { value: "other", label: "Something else" },
  ],
  errors: {
    name: "Enter your name.",
    email: "Enter a valid email, like name@company.com.",
    message: "Write at least 20 characters so I know how to help.",
  },
  success: "Message sent. I'll reply within two working days.",
  failure: "Couldn't send right now. Please email me instead.",
};

/** Same checks as the prototype. Returns { name, email, message } -> true when valid. */
export function validateContact({ name, email, message }) {
  return {
    name: name.trim().length > 1,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    message: message.trim().length >= 20,
  };
}
