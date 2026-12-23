// The bpl-tools dashboard icons, as bundled into this free plugin. The "Upgrade Pro" buttons of the dashboard header
// and the Welcome overview show a plain arrow instead of a padlock or a crown (see webpack.config.js). bpl-tools
// itself is not changed.
export * from '../../../../bpl-tools/Admin/utils/icons';

const upgradeIcon = <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth={2} strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
	<line x1='7' y1='17' x2='17' y2='7' /><polyline points='7 7 17 7 17 17' />
</svg>;

export const upgradeProIcon = upgradeIcon;
export const crownIcon = upgradeIcon;
