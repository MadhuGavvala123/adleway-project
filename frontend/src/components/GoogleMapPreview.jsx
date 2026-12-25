import React, { useEffect, useRef, useState } from 'react';
import { MapPin, ExternalLink, Search, X, Loader2 } from 'lucide-react';
import {
  buildExternalMapLink,
  buildFreeMapEmbedUrl,
  searchMapAddresses,
} from '../utils/mapUtils';

const DEFAULT_PREVIEW_LOCATION = 'India';

export default function GoogleMapPreview({
  mapLink,
  address,
  height = 290,
  title = 'Business Location Map',
  searchable = false,
  showDefaultMap = false,
  placeholder = 'Search business name, landmark, or address...',
  onChange,
}) {
  const [query, setQuery] = useState(mapLink || '');
  const [committedLink, setCommittedLink] = useState(mapLink || '');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [searchError, setSearchError] = useState('');
  const skipSuggestRef = useRef(false);

  useEffect(() => {
    setQuery(mapLink || '');
    const timer = setTimeout(() => {
      setCommittedLink(mapLink || '');
    }, 450);
    return () => clearTimeout(timer);
  }, [mapLink]);

  useEffect(() => {
    if (!searchable) return;
    if (skipSuggestRef.current) {
      skipSuggestRef.current = false;
      return;
    }
    const text = String(query || '').trim();
    if (text.length < 3 || /^https?:\/\//i.test(text) || text.includes('<iframe')) {
      setResults([]);
      setShowResults(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const matches = await searchMapAddresses(text);
        if (!cancelled) {
          setResults(matches);
          setShowResults(matches.length > 0);
        }
      } catch {
        if (!cancelled) {
          setResults([]);
        }
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, searchable]);

  const hasCustomLocation = Boolean(String(committedLink || '').trim() || String(address || '').trim());
  const embedUrl = hasCustomLocation
    ? buildFreeMapEmbedUrl(committedLink, address)
    : showDefaultMap
    ? 'https://maps.google.com/maps?q=India&t=&z=5&ie=UTF8&iwloc=&output=embed'
    : '';
  const externalUrl = buildExternalMapLink(
    committedLink || mapLink || (showDefaultMap ? DEFAULT_PREVIEW_LOCATION : ''),
    address
  );

  const runSearch = async (rawText) => {
    const text = String(rawText ?? query).trim();
    if (!text) return;

    skipSuggestRef.current = true;
    setCommittedLink(text);
    if (onChange) onChange(text);

    if (/^https?:\/\//i.test(text) || text.includes('<iframe')) {
      setResults([]);
      setShowResults(false);
      setSearchError('');
      return;
    }

    setSearching(true);
    setSearchError('');
    try {
      const matches = await searchMapAddresses(text);
      setResults(matches);
      setShowResults(matches.length > 0);
      if (matches.length === 0) {
        setSearchError('No exact pin suggestions found. Showing map search for your text.');
      }
    } catch {
      setResults([]);
      setShowResults(false);
      setSearchError('Showing map search for your entered address.');
    } finally {
      setSearching(false);
    }
  };

  const handleSelectResult = (item) => {
    skipSuggestRef.current = true;
    setQuery(item.label);
    setCommittedLink(item.label);
    setResults([]);
    setShowResults(false);
    setSearchError('');
    if (onChange) {
      onChange(item.label);
    }
  };

  const handleClear = () => {
    skipSuggestRef.current = true;
    setQuery('');
    setCommittedLink('');
    setResults([]);
    setShowResults(false);
    setSearchError('');
    if (onChange) onChange('');
  };

  return (
    <div>
      {searchable && (
        <div className="map-search-block">
          <div className="map-search-row">
            <div className="map-search-input-wrap">
              <Search size={15} className="map-search-icon" />
              <input
                type="text"
                className="input map-search-input"
                placeholder={placeholder}
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  if (onChange) onChange(val);
                  setSearchError('');
                  if (!val.trim()) {
                    setResults([]);
                    setShowResults(false);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    runSearch(query);
                  }
                }}
              />
              {query && (
                <button
                  type="button"
                  className="map-search-clear"
                  onClick={handleClear}
                  aria-label="Clear location"
                  title="Clear location"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm map-search-btn"
              onClick={() => runSearch(query)}
              disabled={searching || !query.trim()}
            >
              {searching ? <Loader2 size={14} className="map-spin" /> : <Search size={14} />}
              <span>Find on map</span>
            </button>
          </div>

          {showResults && results.length > 0 && (
            <div className="map-search-results" role="listbox" aria-label="Matching locations">
              {results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="map-search-option"
                  onClick={() => handleSelectResult(item)}
                >
                  <MapPin size={14} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          )}

          {searchError && (
            <div className="hint" style={{ marginTop: 6 }}>
              {searchError}
            </div>
          )}
        </div>
      )}

      {!embedUrl ? (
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
            Search your business address above, paste a Google Maps share link, or fill your address in Contact Details to display the embedded map here.
          </span>
        </div>
      ) : (
        <>
          <div className="map-frame-wrap">
            <iframe
              key={embedUrl}
              src={embedUrl}
              title={title}
              style={{ height }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          {externalUrl && (
            <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span className="hint" style={{ fontSize: 12 }}>
                {hasCustomLocation
                  ? 'Map embedded and ready for your live website.'
                  : 'Default map view — search your address above to pin your exact location.'}
              </span>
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
                  color: '#1d4ed8',
                }}
              >
                Open in Google Maps
                <ExternalLink size={13} />
              </a>
            </div>
          )}
        </>
      )}
    </div>
  );
}
