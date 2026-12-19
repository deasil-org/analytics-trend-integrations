<?php
/**
 * The plugin's own translations, and links to the AnalyticsTrend docs in the
 * language the admin reads WordPress in.
 */

defined( 'ABSPATH' ) || exit;

// The translations this plugin ships, loaded by file. WordPress fetches a
// plugin's translations from translate.wordpress.org on its own, but only once
// they are there; until then these files are the plugin's French, Spanish,
// Portuguese and German. From 6.5, a .mo path also finds the .l10n.php beside it.
function analyticstrend_load_textdomain(): void {
	unload_textdomain( 'analyticstrend' );
	$locale = determine_locale();
	load_textdomain( 'analyticstrend', dirname( ANALYTICSTREND_FILE ) . '/languages/analyticstrend-' . $locale . '.mo', $locale );
}
add_action( 'init', 'analyticstrend_load_textdomain' );

/**
 * A page of the AnalyticsTrend docs: in French, Spanish, Portuguese or German
 * when WordPress is shown in one of them, and in English otherwise.
 */
function analyticstrend_docs_url( string $page = 'guide/install-wordpress' ): string {
	$language = strtolower( substr( determine_locale(), 0, 2 ) );
	$prefix   = in_array( $language, array( 'fr', 'es', 'pt', 'de' ), true ) ? $language . '/' : '';
	return 'https://analyticstrend.com/docs/' . $prefix . $page;
}

/** Settings and Docs, on the plugin's row in Plugins. */
function analyticstrend_action_links( array $links ): array {
	$settings = sprintf( '<a href="%s">%s</a>', esc_url( admin_url( 'options-general.php?page=analyticstrend' ) ), esc_html__( 'Settings', 'analyticstrend' ) );
	$docs     = sprintf( '<a href="%s">%s</a>', esc_url( analyticstrend_docs_url() ), esc_html__( 'Docs', 'analyticstrend' ) );
	array_unshift( $links, $settings, $docs );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( ANALYTICSTREND_FILE ), 'analyticstrend_action_links' );
