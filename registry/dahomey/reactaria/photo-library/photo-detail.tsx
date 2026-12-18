/**
 * Photothèque, from React Aria (https://react-aria.adobe.com).
 * Copyright 2019 Adobe. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import './photo-detail.css';
import {Button} from 'react-aria-components';
import {ChevronLeft} from 'lucide-react';
import photos from './photos.json';
import {flushSync} from 'react-dom';
import {useEffect, useState} from 'react';

type Photo = (typeof photos)[0];
interface PhotoDetailProps {
  photo: Photo;
  onBack: () => void;
}

export function PhotoDetail({photo, onBack}: PhotoDetailProps) {
  let [src, setSrc] = useState(photo.urls.small);
  useEffect(() => {
    // Start with already loaded thumbnail and swap to larger size image when loaded
    let img = new Image();
    img.onload = () => setSrc(photo.urls.regular);
    img.src = photo.urls.regular;
  }, [photo.urls.regular]);

  return (
    <div className="rap-layout">
      <div className="rap-toolbar">
        <Button
          aria-label="Retour aux photos"
          className="rap-toolbar-Button"
          onPress={() => {
            // Without View Transitions (or with reduced motion): a plain state update.
            if (typeof document.startViewTransition !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
              onBack();
              return;
            }
            // Transition back to the grid view
            document
              .startViewTransition(async () => {
                flushSync(() => onBack());

                // Find corresponding photo in grid and mark it as transitioning.
                let el = document.querySelector('[data-photo-id="' + photo.id + '"]');
                el?.classList.add('rap-photo-transition');
              })
              .ready.then(() => {
                let el = document.querySelector('[data-photo-id="' + photo.id + '"]');
                el?.classList.remove('rap-photo-transition');
              });
          }}>
          <ChevronLeft size={18} style={{display: 'block'}} />
        </Button>
        <div className="rap-photo-info">
          <span>{photo.username}</span>
          {photo.description && <span>{photo.description}</span>}
        </div>
      </div>
      <div className="rap-photo-detail">
        <img
          src={src}
          alt={photo.description || ''}
          style={{'--width': photo.width, '--height': photo.height} as any}
        />
      </div>
    </div>
  );
}
