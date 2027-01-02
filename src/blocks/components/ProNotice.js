// A note in the block settings (by default about what Pro adds). Same look as the bpl-tools info Notice, always with a
// neutral info icon, never a crown.
import '../../../../bpl-tools/Components/Notice/style.scss';
import './ProNotice.scss';

const ProNotice = ({ className = 'bPlMT10', status = 'info', children }) => (
	<div className={`bPlNotice ytplayer-notice-${status} ${className}`}>
		<div className='ytplayer-notice-icon'>
			<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
				<circle cx='12' cy='12' r='10' /><line x1='12' y1='16' x2='12' y2='12' /><line x1='12' y1='8' x2='12.01' y2='8' />
			</svg>
		</div>
		<span>{children}</span>
	</div>
);

export default ProNotice;
