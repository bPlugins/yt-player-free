<?php

namespace YTPlayer\Database; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

/**
 * The table of saved player presets.
 */
class Presets
{
    const NAME    = 'yt_player_presets';
    const VERSION = 3;

    protected $table;

    public function __construct(Table $table){
        $this->table = $table;
    }

    /** Whether the table was created and checked (see Table::create()). */
    public static function isReady(){
        return (int) get_option(self::NAME . '_database_version', 0) > 0;
    }

    /**
     * dbDelta() format: one column or key per line and two spaces after PRIMARY KEY. The key on the name uses its
     * first 191 characters, the longest utf8mb4 key every supported MySQL version accepts.
     *
     * @return bool Whether the table is ready.
     */
    public function install()
    {
        return $this->table->create(
            self::NAME,
            "id mediumint(9) NOT NULL AUTO_INCREMENT,
name varchar(256) NOT NULL,
preset text NOT NULL,
created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated_at timestamp NULL DEFAULT NULL,
PRIMARY KEY  (id),
UNIQUE KEY name (name(191))",
            array('id', 'name', 'preset'),
            self::VERSION
        );
    }
}
