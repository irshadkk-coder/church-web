<?php
/**
 * Plugin Name: St. Mary's Historic Parish — Headless CMS & On-Demand ISR Revalidation
 * Description: Registers Custom Post Types (church_video, church_pdf, church_event, church_ministry)
 *              with explicit REST API exposure, provides a WordPress Settings page for church info,
 *              and sends secure POST webhooks to the Next.js App Router /api/revalidate endpoint
 *              to trigger on-demand revalidateTag() cache invalidation.
 * Version: 1.2.0
 *
 * Installation (Must-Use Plugin — loads automatically without activation):
 *   1. Copy this file to: wp-content/mu-plugins/parish-headless-cms.php
 *   2. Add the following constants to wp-config.php (above "That's all, stop editing!"):
 *        define('PARISH_FRONTEND_REVALIDATE_URL', 'https://your-vercel-app.vercel.app/api/revalidate');
 *        define('PARISH_REVALIDATION_SECRET', 'your-long-random-shared-secret');
 *   3. Ensure REVALIDATION_SECRET in Vercel / Next.js matches PARISH_REVALIDATION_SECRET.
 */

if (!defined('ABSPATH')) {
    exit;
}

/**
 * 1. Register Custom Post Types with show_in_rest => true
 *    WordPress does NOT expose CPTs to /wp-json/wp/v2 automatically unless show_in_rest is enabled.
 */
add_action('init', function () {
    $cpts = [
        'church_video' => [
            'label'       => 'YouTube Sermons & Media',
            'rest_base'   => 'church_video',
            'menu_icon'   => 'dashicons-video-alt3',
            'supports'    => ['title', 'excerpt', 'custom-fields'],
        ],
        'church_pdf' => [
            'label'       => 'PDF Publications',
            'rest_base'   => 'church_pdf',
            'menu_icon'   => 'dashicons-media-document',
            'supports'    => ['title', 'excerpt', 'custom-fields'],
        ],
        'church_event' => [
            'label'       => 'Parish Events',
            'rest_base'   => 'church_event',
            'menu_icon'   => 'dashicons-calendar-alt',
            'supports'    => ['title', 'excerpt', 'custom-fields'],
        ],
        'church_ministry' => [
            'label'       => 'Ministries & Guilds',
            'rest_base'   => 'church_ministry',
            'menu_icon'   => 'dashicons-groups',
            'supports'    => ['title', 'editor', 'excerpt', 'thumbnail', 'custom-fields'],
        ],
    ];

    foreach ($cpts as $post_type => $args) {
        register_post_type($post_type, [
            'label'        => $args['label'],
            'public'       => true,
            'show_in_rest' => true,
            'rest_base'    => $args['rest_base'],
            'menu_icon'    => $args['menu_icon'],
            'supports'     => $args['supports'],
            'has_archive'  => false,
        ]);
    }
});

/**
 * 2. Expose Church Contact & Worship Settings at /wp-json/parish/v1/settings
 *    Note: If using Advanced Custom Fields (ACF), enable "Show in REST API" on each Field Group.
 */
add_action('rest_api_init', function () {
    register_rest_route('parish/v1', '/settings', [
        'methods'             => 'GET',
        'permission_callback' => '__return_true',
        'callback'            => function () {
            return [
                'church_name'     => get_bloginfo('name'),
                'founded_year'    => (int) get_option('parish_founded_year', 1884),
                'motto'           => get_option('parish_motto', get_bloginfo('description')),
                'welcome_headline'=> get_option('parish_welcome_headline', ''),
                'welcome_message' => get_option('parish_welcome_message', ''),
                'intro_summary'   => get_option('parish_intro_summary', ''),
                'address_line_1'  => get_option('parish_address_line_1', ''),
                'address_line_2'  => get_option('parish_address_line_2', ''),
                'city'            => get_option('parish_city', ''),
                'state'           => get_option('parish_state', ''),
                'postal_code'     => get_option('parish_postal_code', ''),
                'country'         => get_option('parish_country', 'United States'),
                'phone'           => get_option('parish_phone', ''),
                'email'           => get_option('parish_email', get_bloginfo('admin_email')),
                'office_hours'    => get_option('parish_office_hours', ''),
            ];
        },
    ]);
});

/**
 * 3. WordPress Admin Settings Page for Parish Information (triggers `settings` cache revalidation)
 */
add_action('admin_menu', function () {
    add_options_page(
        'Parish Information & Revalidation',
        'Parish Info',
        'manage_options',
        'parish-settings',
        function () {
            if (!current_user_can('manage_options')) {
                return;
            }
            ?>
            <div class="wrap">
                <h1>Parish Information &amp; Headless Cache</h1>
                <p>Saving changes here updates <code>/wp-json/parish/v1/settings</code> and automatically triggers <code>settings</code> revalidation.</p>
                <form method="post" action="options.php">
                    <?php
                    settings_fields('parish_settings_group');
                    do_settings_sections('parish-settings');
                    submit_button('Save Parish Settings & Revalidate');
                    ?>
                </form>
            </div>
            <?php
        }
    );
});

add_action('admin_init', function () {
    $fields = [
        'parish_welcome_headline' => 'Welcome Headline',
        'parish_welcome_message'  => 'Welcome Message',
        'parish_address_line_1'   => 'Street Address',
        'parish_city'             => 'City',
        'parish_state'            => 'State',
        'parish_postal_code'      => 'Postal Code',
        'parish_phone'            => 'Telephone',
        'parish_email'            => 'Parish Email',
        'parish_office_hours'     => 'Office Hours',
    ];

    add_settings_section('parish_main_section', 'Church Contact & Welcome Details', '__return_false', 'parish-settings');

    foreach ($fields as $option_name => $label) {
        register_setting('parish_settings_group', $option_name, [
            'type'              => 'string',
            'sanitize_callback' => 'sanitize_text_field',
        ]);

        add_settings_field(
            $option_name,
            $label,
            function () use ($option_name) {
                $value = get_option($option_name, '');
                printf(
                    '<input type="text" class="regular-text" name="%1$s" value="%2$s" />',
                    esc_attr($option_name),
                    esc_attr($value)
                );
            },
            'parish-settings',
            'parish_main_section'
        );
    }
});

/**
 * 4. Map WordPress post types to frontend cache content types (`pages`, `news`, `media`, `downloads`, `settings`).
 */
function parish_map_post_type_to_content_type($post_type) {
    $map = [
        'page'            => 'pages',
        'post'            => 'news',
        'church_video'    => 'media',
        'church_pdf'      => 'downloads',
        'church_event'    => 'events',
        'church_ministry' => 'ministries',
    ];

    return $map[$post_type] ?? null;
}

/**
 * 5. Send a secure, non-blocking POST webhook to the frontend /api/revalidate endpoint.
 *    Never logs PARISH_REVALIDATION_SECRET.
 */
function parish_send_revalidation_webhook($content_type, $action, $slug = null, $id = null) {
    if (!defined('PARISH_FRONTEND_REVALIDATE_URL') || !defined('PARISH_REVALIDATION_SECRET')) {
        return;
    }

    $url = trim((string) PARISH_FRONTEND_REVALIDATE_URL);
    $secret = trim((string) PARISH_REVALIDATION_SECRET);

    if ($url === '' || $secret === '') {
        return;
    }

    $payload = [
        'contentType' => $content_type,
        'tag'         => $content_type,
        'action'      => $action,
    ];

    if (is_string($slug) && $slug !== '') {
        $payload['slug'] = sanitize_title($slug);
    }

    if (is_numeric($id) && (int) $id > 0) {
        $payload['id'] = (int) $id;
    }

    wp_remote_post($url, [
        'timeout'  => 5,
        'blocking' => false,
        'headers'  => [
            'Content-Type'          => 'application/json',
            'x-revalidation-secret' => $secret,
        ],
        'body'     => wp_json_encode($payload),
    ]);
}

/**
 * 6. Trigger revalidation on publish, update, unpublish, trash, and permanent deletion.
 */
add_action('transition_post_status', function ($new_status, $old_status, $post) {
    if (!($post instanceof WP_Post)) {
        return;
    }
    if (wp_is_post_revision($post->ID) || wp_is_post_autosave($post->ID)) {
        return;
    }
    if ($new_status === 'auto-draft') {
        return;
    }

    $content_type = parish_map_post_type_to_content_type($post->post_type);
    if ($content_type === null) {
        return;
    }

    // Only invalidate public cache when post is live, just went live, or was removed from live status.
    if ($new_status === 'publish') {
        $action = ($old_status === 'publish') ? 'update' : 'publish';
        parish_send_revalidation_webhook($content_type, $action, $post->post_name, $post->ID);
    } elseif ($old_status === 'publish' && $new_status !== 'publish') {
        $action = ($new_status === 'trash') ? 'trash' : 'unpublish';
        parish_send_revalidation_webhook($content_type, $action, $post->post_name, $post->ID);
    }
}, 20, 3);

add_action('trashed_post', function ($post_id) {
    $post = get_post($post_id);
    if (!$post || wp_is_post_revision($post_id)) {
        return;
    }
    $content_type = parish_map_post_type_to_content_type($post->post_type);
    if ($content_type !== null) {
        parish_send_revalidation_webhook($content_type, 'trash', $post->post_name, $post->ID);
    }
});

add_action('before_delete_post', function ($post_id) {
    $post = get_post($post_id);
    if (!$post || wp_is_post_revision($post_id)) {
        return;
    }
    $content_type = parish_map_post_type_to_content_type($post->post_type);
    if ($content_type !== null) {
        parish_send_revalidation_webhook($content_type, 'delete', $post->post_name, $post->ID);
    }
});

/**
 * 7. Trigger `downloads` revalidation when PDF attachments are uploaded, edited, or deleted.
 */
function parish_handle_pdf_attachment_change($attachment_id, $action) {
    if (get_post_mime_type($attachment_id) !== 'application/pdf') {
        return;
    }
    $attachment = get_post($attachment_id);
    $slug = $attachment ? $attachment->post_name : null;
    parish_send_revalidation_webhook('downloads', $action, $slug, $attachment_id);
}

add_action('add_attachment', function ($attachment_id) {
    parish_handle_pdf_attachment_change($attachment_id, 'create');
});
add_action('edit_attachment', function ($attachment_id) {
    parish_handle_pdf_attachment_change($attachment_id, 'update');
});
add_action('delete_attachment', function ($attachment_id) {
    parish_handle_pdf_attachment_change($attachment_id, 'delete');
});

/**
 * 8. Trigger `settings` revalidation when church information options are updated.
 *    Debounced per request so saving multiple fields sends one webhook.
 */
add_action('updated_option', function ($option_name) {
    static $settings_revalidated = false;
    if ($settings_revalidated) {
        return;
    }

    $watched_core_options = ['blogname', 'blogdescription', 'admin_email'];
    $is_parish_option = strpos((string) $option_name, 'parish_') === 0;

    if ($is_parish_option || in_array($option_name, $watched_core_options, true)) {
        $settings_revalidated = true;
        parish_send_revalidation_webhook('settings', 'update');
    }
}, 20, 1);
