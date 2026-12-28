import { getTrack } from '@/data/catalog';
import { artworkSrcset } from '@/lib/providers';

interface FeatureSlot {
  id: string;
  title: string;
  description: string;
  lead?: boolean;
}

const FEATURE_SLOTS: FeatureSlot[] = [
  {
    id: 'dive',
    title: 'Liquid Glass interface',
    description: 'The app’s interface is built on translucent, layered glass.',
    lead: true,
  },
  {
    id: 'dsotm',
    title: 'More to come',
    description: 'We’ll share this feature closer to launch.',
  },
  {
    id: 'coldmess',
    title: 'More to come',
    description: 'We’ll share this feature closer to launch.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="sec">
      <p className="lbl">Features</p>
      <h2>What Velox does.</h2>
      <p className="sub">
        The interface is the first thing we can show. More will be announced.
      </p>
      <div className="feat">
        {FEATURE_SLOTS.map((slot) => {
          const item = getTrack(slot.id);
          const sizes = slot.lead
            ? '(max-width: 860px) 92vw, 720px'
            : '(max-width: 860px) 92vw, 450px';

          return (
            <article
              key={slot.id}
              className={slot.lead ? 'fc lead' : 'fc'}
              data-fc-cover={slot.id}
            >
              {item ? (
                <img
                  className="fc-img"
                  src={item.artwork1200 || item.artwork600}
                  srcSet={artworkSrcset(item)}
                  sizes={sizes}
                  alt={`${item.album} by ${item.artist}`}
                  width={1200}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                />
              ) : null}
              <div className="glass">
                <h3>{slot.title}</h3>
                <p>{slot.description}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
