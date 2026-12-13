<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import Alert from '../shared/Alert.svelte';
	import { getAuthErrorMessage, type AuthErrorDisplay } from '$lib/constants/authErrors';

	let error: AuthErrorDisplay | null = $state(null);
	// Prevents the URL-cleanup navigation from clearing the message just set.
	let consumed = false;

	afterNavigate(({ to }) => {
		const url = to?.url;
		const code = url?.searchParams.get('code') ?? url?.searchParams.get('error');

		if (!url || !code) {
			if (!consumed) error = null;
			return;
		}

		consumed = true;
		error = getAuthErrorMessage(code);

		const cleaned = new URL(url);
		cleaned.searchParams.delete('error');
		cleaned.searchParams.delete('code');
		void goto(cleaned.pathname + cleaned.search, {
			replaceState: true,
			keepFocus: true,
			noScroll: true
		});
	});
</script>

{#if error}
	<Alert
		variant="error"
		title={error.title}
		message={error.message}
		actionIconName="hugeicons--cancel-01"
		actionFunction={() => (error = null)}
	/>
{/if}
