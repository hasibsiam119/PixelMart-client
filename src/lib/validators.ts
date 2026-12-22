// Small form validators. Each returns an error message, or "" when valid.

export function validateName(name: string): string {
  const value = name.trim()

  if (!value) return "Name is required."
  if (value.length < 2) return "Name must be at least 2 characters."
  if (value.length > 80) return "Name must be 80 characters or less."

  return ""
}

export function validateEmail(email: string): string {
  const value = email.trim()

  if (!value) return "Email is required."

  // Basic pattern: letters, then @, then a domain with a dot.
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailPattern.test(value)) return "Please enter a valid email address."

  return ""
}

export function validatePassword(password: string): string {
  if (!password) return "Password is required."
  if (password.length < 6) return "Password must be at least 6 characters."
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter."
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter."
  }

  return ""
}
