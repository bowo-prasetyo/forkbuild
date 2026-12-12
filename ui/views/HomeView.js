import { defineAsyncComponent } from 'vue';
import { STARTER_JOB_ID, STARTER_STRUCTURE_ID } from '../../application/home/FeaturedBuilds.js';
import { currentLocale, t } from '../i18n/i18n.js';
import { userGuideUrl } from '../i18n/userGuide.js';
import InstallAppButton from '../components/pwa/InstallAppButton.js';
import ChallengeCard from '../components/challenge/ChallengeCard.js';

const SOURCE_URL = 'https://github.com/bowo-prasetyo/forkbuild';
// Instruments, the page that lists all of Bowo Prasetyo's apps. A plain link
// from the footer, with no tracking or query parameters. The dial is
// Instruments' mark, hidden from screen readers. Instruments has a copy in
// Indonesian and in Japanese, each in a folder of its own: the link opens the
// one in ForkBuild's language, and the English page for any other.
const INSTRUMENTS_URL = 'https://bowo-prasetyo.github.io/projects/';
const INSTRUMENTS_FOLDER = Object.freeze({ id: 'id/', ja: 'ja/' });

// Instruments' page for a locale code: its own copy, else the English one.
export function instrumentsUrl(code) {
    return INSTRUMENTS_URL + (Object.hasOwn(INSTRUMENTS_FOLDER, code) ? INSTRUMENTS_FOLDER[code] : '');
}

// The 3D showcase and the ready-made builds' thumbnails need Three.js and
// the brick libraries, which the first load leaves out
// (tests/InitialLoadModuleGraph.test.js), so they load once Home has
// rendered. Until then each keeps its space with an empty placeholder.
const HomeShowcase = defineAsyncComponent(() => import('../components/home/HomeShowcase.js'));
const FeaturedBuilds = defineAsyncComponent(() => import('../components/featured/FeaturedBuilds.js'));
// Read this device's own records, so they load after Home too.
const BuilderStamps = defineAsyncComponent(() => import('../components/home/BuilderStamps.js'));
const WelcomeBack = defineAsyncComponent(() => import('../components/home/WelcomeBack.js'));

const REASONS = Object.freeze([
    { icon: '🧱', title: 'homeView.buildTitle', text: 'homeView.buildText' },
    { icon: '🔀', title: 'homeView.remixTitle', text: 'homeView.remixText' },
    { icon: '🌍', title: 'homeView.exploreTitle', text: 'homeView.exploreText' },
    { icon: '🔑', title: 'homeView.ownTitle', text: 'homeView.ownText' }
]);

// The landing page: for a returning builder, the way back to their last
// build; what ForkBuild is, a way straight into building (a ready-made
// house, from the button or the turning village itself, or an empty plot),
// this week's build challenge, ready-made builds to remix, and why it's
// worth trying. The first page most visits open, and the only one in the
// first load.
export default {
    name: 'HomeView',
    components: { HomeShowcase, FeaturedBuilds, InstallAppButton, ChallengeCard, BuilderStamps, WelcomeBack },
    setup() {
        return {
            t,
            reasons: REASONS,
            starterRoute: { path: '/editor', query: { start: STARTER_STRUCTURE_ID, job: STARTER_JOB_ID } },
            guideUrl: userGuideUrl(currentLocale().code),
            sourceUrl: SOURCE_URL,
            // Changing the language reloads the app, so the page's locale holds.
            instrumentsUrl: instrumentsUrl(currentLocale().code)
        };
    },
    template: `
        <section class="home-view">
            <div class="home-inner">
                <WelcomeBack />

                <header class="home-hero">
                    <div class="home-hero-text">
                        <p class="tagline">{{ t('homeView.tagline') }}</p>
                        <h1 class="home-title">{{ t('homeView.heroTitle') }}</h1>
                        <p class="home-lead">{{ t('homeView.heroLead') }}</p>
                        <div class="home-actions">
                            <router-link :to="starterRoute" class="cta-button home-cta-primary">{{ t('homeView.tryStarter') }}</router-link>
                            <router-link to="/editor" class="home-cta-secondary">{{ t('homeView.startFromScratch') }}</router-link>
                            <router-link to="/repository" class="home-cta-secondary">{{ t('homeView.exploreBuilds') }}</router-link>
                        </div>
                        <p class="home-reassurance">{{ t('homeView.noAccountNeeded') }}</p>
                        <InstallAppButton class="home-install" :why="t('installApp.why')" />
                    </div>
                    <router-link :to="starterRoute" class="home-hero-visual home-showcase-link" :aria-label="t('homeView.showcaseStart')">
                        <HomeShowcase />
                        <span class="home-showcase-start" aria-hidden="true">{{ t('homeView.showcaseStartChip') }}</span>
                    </router-link>
                </header>

                <ChallengeCard />

                <BuilderStamps />

                <section class="home-section" aria-labelledby="home-featured-title">
                    <h2 id="home-featured-title">{{ t('featuredBuilds.title') }}</h2>
                    <p class="home-section-lead">{{ t('featuredBuilds.lead') }}</p>
                    <FeaturedBuilds />
                </section>

                <section class="home-section" aria-labelledby="home-why-title">
                    <h2 id="home-why-title">{{ t('homeView.whyTitle') }}</h2>
                    <ul class="home-reasons">
                        <li v-for="reason in reasons" :key="reason.title" class="home-reason">
                            <span class="home-reason-icon" aria-hidden="true">{{ reason.icon }}</span>
                            <h3>{{ t(reason.title) }}</h3>
                            <p>{{ t(reason.text) }}</p>
                        </li>
                    </ul>
                </section>

                <footer class="home-footer">
                    <p>{{ t('homeView.openSource') }}</p>
                    <p class="home-footer-links">
                        <a :href="guideUrl" target="_blank" rel="noopener">{{ t('homeView.userGuide') }}</a>
                        <a :href="sourceUrl" target="_blank" rel="noopener">{{ t('homeView.sourceCode') }}</a>
                        <a class="home-instruments" :href="instrumentsUrl" target="_blank" rel="noopener"><svg class="instruments-mark" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" /><path d="M12 12 17 6.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /><circle cx="12" cy="12" r="2" fill="currentColor" /></svg>{{ t('homeView.instruments', { name: 'Instruments' }) }}</a>
                    </p>
                </footer>
            </div>
        </section>
    `
};
