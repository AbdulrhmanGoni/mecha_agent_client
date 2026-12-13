// Keep codes in sync with the backend's authErrorCodes.

export type AuthErrorDisplay = {
	title: string;
	message: string;
};

const fallbackError: AuthErrorDisplay = {
	title: 'Something went wrong',
	message: 'Please try again.'
};

const authErrorMessages: Record<string, AuthErrorDisplay> = {
	// Same copy on purpose: don't reveal whether the account exists.
	no_user: {
		title: 'Sign-in failed',
		message: 'Invalid email or password.'
	},
	wrong_credentials: {
		title: 'Sign-in failed',
		message: 'Invalid email or password.'
	},
	too_many_tries: {
		title: 'Too many attempts',
		message: 'Too many failed attempts. Please try again after 30 minutes.'
	},
	wrong_signing_method: {
		title: 'Another method was used',
		message: 'This email already has an account. Continue with the provider you originally signed up with.'
	},
	user_already_exists: {
		title: 'Account already exists',
		message: 'An account with this email already exists. Just sign in instead.'
	},
	not_verified_email: {
		title: 'Email not verified',
		message: 'Your email is not verified yet. Please enter the OTP we sent you (it expires after 3 minutes).'
	},
	validation_failed: {
		title: 'Check your details',
		message: 'Username must be 3–70 characters, the email must be valid, and the password must be 6–200 characters.'
	},
	unexpected_error: fallbackError,
	credentials: fallbackError,
	Configuration: fallbackError
};

export function getAuthErrorMessage(code: string | null | undefined): AuthErrorDisplay {
	if (!code) return fallbackError;
	return authErrorMessages[code] ?? fallbackError;
}
