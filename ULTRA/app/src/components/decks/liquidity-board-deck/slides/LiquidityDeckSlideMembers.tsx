import DeckPhoto from '@/components/presentation/DeckPhoto';
import { USSFCU_PHOTO_FALLBACK } from './photoFallback';
import { askProps } from '@/components/decks/liquidity-board-deck/askAbout';

const MEMBER_PHOTO = 'https://cdn.firstbranchcms.com/kcms-structure/fd00250f-42cb-44ba-90ae-32a27a7c5f9e/image.jpeg';

// Render the pull-quote with its emphasized word styled in gold.
interface QuoteProps {
  text: string;
  em?: string;
}

function Quote({ text, em }: QuoteProps) {
  if (!em || !text.includes(em)) return <>&ldquo;{text}&rdquo;</>;
  const [before, after] = text.split(em);
  return (<>&ldquo;{before}<em>{em}</em>{after}&rdquo;</>);
}

export interface SlideMembersProps {
  active: boolean;
  pres: typeof import('@/data/ussfcu/ceo/presentation.json');
}

export default function SlideMembers({ active, pres }: SlideMembersProps) {
  const s = pres.slides.members;
  return (
    <section className={`slide paper2${active ? ' active' : ''}`}>
      <div className="shead">
        <div><div className="eyebrow dark">{s.eyebrow}</div><hr className="kline" /></div>
        <div className="note">{s.note}</div>
      </div>
      <div className="sbody">
        <div className="members">
          <DeckPhoto className="mphoto" fallback={USSFCU_PHOTO_FALLBACK} src={MEMBER_PHOTO} alt="USSFCU member and family" caption={s.photoCaption} capClass="mcap" />
          <div>
            <div {...askProps('mem_mission', 'mquote')}><Quote text={s.quote} em={s.quoteEm} /></div>
            <div className="mattr">{s.attribution}</div>
            <div className="mline">{s.line}</div>
            <div className="mmarks">
              {s.marks.map((m) => (
                <span key={m} {...askProps('mem_awards', 'mmark')}>&#9733; {m}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
