import { __, sprintf } from '@wordpress/i18n';

import '../../../../bpl-tools/Admin/Welcome/style.scss';
import '../../../../bpl-tools/Admin/Welcome/ProAds/style.scss';
import Overview from '../../../../bpl-tools/Admin/Welcome/Overview/Free';
import GettingStarted from '../../../../bpl-tools/Admin/Welcome/GettingStarted';
import Changelog from '../../../../bpl-tools/Admin/Welcome/Changelog';
import Info from '../../../../bpl-tools/Admin/Welcome/Info';
import Button from '../../../../bpl-tools/Components/Button/Button';
import { checkIcon } from '../../../../bpl-tools/Admin/utils/icons';

// The shared Welcome page, with a plain "what Pro adds" box instead of the shared upgrade box.
const ProAds = ({ name, media, proFeatures }) => {
	const { proThumbnail } = media || {};

	return <div className='bPlDashboardWelcomeProAds bPlDashboardCard'>
		<div className='content'>
			<h3>{sprintf(
				/* translators: %s: Plugin name. */
				__('What %s Pro adds', 'yt-player'),
				name
			)}</h3>

			{proFeatures?.length > 0 && <ul>
				{proFeatures.map((f, i) => <li key={i}>
					<span>{checkIcon}</span>
					{f}
				</li>)}
			</ul>}

			<Button href='#pricing'>{__('View Pricing Plan', 'yt-player')}</Button>
		</div>

		{proThumbnail && <figure>
			<img src={proThumbnail} alt={sprintf(
				/* translators: %s: Plugin name. */
				__('%s Pro features', 'yt-player'),
				name
			)} />
		</figure>}
	</div>;
};

const Welcome = (props) => {
	const { gettingStarted, pages, changelogsLimit, changelogsReadMoreLabel } = props;
	const hasTabs = gettingStarted?.tabs?.length > 0;

	return <div className='bPlDashboardWelcome'>
		<div className={`heroRow ${hasTabs ? '' : 'singleCol'}`}>
			<Overview {...props} />

			{hasTabs && <GettingStarted {...gettingStarted} pages={pages} />}
		</div>

		<div className='contentRow'>
			<Changelog {...props} limit={changelogsLimit} loadMoreLabel={changelogsReadMoreLabel} />

			<ProAds {...props} />
		</div>

		<Info {...props} />
	</div>;
};
export default Welcome;
