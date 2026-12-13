<script lang="ts">
	import { signIn } from '@auth/sveltekit/client';
	import { goto } from '$app/navigation';
	import Logo from '../Logo.svelte';
	import OtpInput from './OtpInput.svelte';
	import Alert from '../shared/Alert.svelte';
	import ShowAndHidePasswordButton from '../shared/ShowAndHidePasswordButton.svelte';
	import { getAuthErrorMessage, type AuthErrorDisplay } from '$lib/constants/authErrors';
	import { fetchUserData } from '../../../stores/userData.svelte';

	type UserCredentialsFormProps = {
		isNewUser: boolean;
	};

	type NewUser = {
		username: string;
		email: string;
		password: string;
	};

	const { isNewUser }: UserCredentialsFormProps = $props();

	let newUser: NewUser | undefined = $state(undefined);
	let openOtpFormFor: string | undefined = $state();
	let formError: AuthErrorDisplay | null = $state(null);
	let submitting = $state(false);

	// Inline errors (redirect: false) keep inputs, mode, and OTP step intact.
	async function submitCredentials() {
		if (!newUser || submitting) return;

		submitting = true;
		formError = null;

		try {
			const credentials = isNewUser
				? { ...newUser, intent: 'sign-up' }
				: { email: newUser.email, password: newUser.password, intent: 'sign-in' };

			const res = await signIn('credentials', { ...credentials, redirect: false });

			if (res?.error) {
				formError = getAuthErrorMessage(res.code ?? res.error);
				return;
			}

			// Layout only fetches user data on mount; SPA navigation won't re-trigger it.
			fetchUserData();
			await goto('/', { invalidateAll: true });
		} catch (error) {
			console.error('Credentials sign-in failed', error);
			formError = getAuthErrorMessage('unexpected_error');
		} finally {
			submitting = false;
		}
	}

	function submitHandler(e: SubmitFormEvent) {
		e.preventDefault();
		const formData = new FormData(e.currentTarget);

		const email = formData.get('email')?.toString()!;

		newUser = {
			username: formData.get('username') as string,
			email,
			password: formData.get('password') as string
		};

		if (!isNewUser) {
			void submitCredentials();
			return;
		}

		openOtpFormFor = email;
	}

	let showPassword = $state(false);
</script>

<div class="flex w-full flex-col items-center space-y-3">
	{#if formError}
		<div class="w-full">
			<Alert
				variant="error"
				title={formError.title}
				message={formError.message}
				actionIconName="hugeicons--cancel-01"
				actionFunction={() => (formError = null)}
			/>
		</div>
	{/if}

	{#if isNewUser && openOtpFormFor}
		<OtpInput
			bind:email={openOtpFormFor}
			onVerify={submitCredentials}
			verificationPurpose="sign-up"
		/>
	{:else}
		<div class="flex w-full flex-col items-center space-y-3">
			<Logo className="w-24" />
			<h1 class="text-2xl font-bold">
				Sign
				{#if isNewUser}
					up
				{:else}
					in
				{/if}
				into
				<span class="text-primary-500">Mecha Agent</span>
			</h1>
			<form id="user-credentials-form" class="flex w-full flex-col gap-3" onsubmit={submitHandler}>
				{#if isNewUser}
					<label class="label">
						<span>Username</span>
						<input
							class="input variant-form-material"
							name="username"
							type="text"
							placeholder="Enter your name"
							required
							minlength="3"
							maxlength="70"
						/>
					</label>
				{/if}

				<label class="label">
					<span>Email</span>
					<input
						class="input variant-form-material"
						name="email"
						type="email"
						placeholder="Enter your email"
						required
					/>
				</label>

				<label class="label">
					<div class="flex items-center justify-between">
						Password
						<ShowAndHidePasswordButton bind:showPassword />
					</div>
					<input
						class="input variant-form-material"
						name="password"
						type={showPassword ? 'text' : 'password'}
						placeholder="Enter your password"
						required
						minlength="6"
						maxlength="200"
					/>
				</label>

				<div class="flex flex-wrap items-center gap-3">
					<a class="flex-1 text-sm hover:underline" href="/forgot-password">
						Forgot your password?, Reset it
					</a>
					<button
						class="btn btn-sm self-end bg-primary-500 text-white sm:btn-md"
						type="submit"
						disabled={submitting}
					>
						{#if submitting}
							Signing...
						{:else}
							Sign
							{#if isNewUser}
								up
							{:else}
								in
							{/if}
						{/if}
					</button>
				</div>
			</form>
		</div>
	{/if}
</div>
