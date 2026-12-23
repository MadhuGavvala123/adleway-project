import React from 'react';
import { MapPin, ExternalLink } from 'lucide-react';
import { buildExternalMapLink, buildFreeMapEmbedUrl } from '../utils/mapUtils';

export default function GoogleMapPreview({ mapLink, address, height = 290, title = 'Business Location Map' }) {
  const embedUrl = buildFreeMapEmbedUrl(mapLink, address);
  const externalUrl = buildExternalMapLink(mapLink, address);

  if (!embedUrl) {
    return (
      <div
        className="map-frame-wrap"
        style={{
          height,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          padding: 20,
          textAlign: 'center',
          color: '#64748b',
        }}
      >
        <MapPin size={28} />
        <strong style={{ color: '#334155' }}>Live Map Preview</strong>
        <span style={{ fontSize: '0.86rem', maxWidth: 360 }}>
          Enter your Google Maps link, embed snippet, or full business address to preview your location on the map.
        </span>
      </div>
    );
  }

  return (
    <div>
      <div className="map-frame-wrap">
        <iframe
          src={embedUrl}
          title={title}
          style={{ height }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      {externalUrl && (
        <div style={{ marginTop: 8, display: 'flex', justifyContent: 'flex-end' }}>
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: '0.82rem',
              fontWeight: 600,
              color: '#166aea',
            }}
          >
            Open in Google Maps
            <ExternalLink size={13} />
          </a>
        </div>
      )}
    </div>
  );
}
