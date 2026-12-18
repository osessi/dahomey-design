/**
 * Photothèque, from React Aria (https://react-aria.adobe.com).
 * Copyright 2019 Adobe. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Button,
  Collection,
  isTextDropItem,
  Tree,
  TreeItem,
  TreeItemContent,
  useDragAndDrop
} from 'react-aria-components';
import {ChevronRight} from 'lucide-react';
import albums from './albums.json';
import './sidebar.css';

interface Album {
  id: string;
  name: string;
  children?: Album[];
}

interface SidebarProps {
  selectedAlbum: string;
  onSelectionChange: (albumId: string) => void;
  isVisible: boolean;
  onDrop: (albumId: string, photoIds: string[]) => void;
}

export function Sidebar({selectedAlbum, onSelectionChange, isVisible, onDrop}: SidebarProps) {
  // Accept drag and drop to move photos between albums
  let {dragAndDropHooks} = useDragAndDrop({
    acceptedDragTypes: ['photo'],
    shouldAcceptItemDrop: target => target.key !== 'library' && target.key !== selectedAlbum,
    onItemDrop: async e => {
      let items = await Promise.all(
        e.items.filter(isTextDropItem).map(async item => JSON.parse(await item.getText('photo')).id)
      );
      onDrop(e.target.key as string, items);
    }
  });

  let renderAlbum = (album: Album) => (
    <TreeItem textValue={album.name} className="rap-sidebar-TreeItem">
      <TreeItemContent>
        {album.children && (
          <Button slot="chevron" className="rap-chevron">
            <ChevronRight size={16} />
          </Button>
        )}
        <span>{album.name}</span>
      </TreeItemContent>
      {album.children && <Collection items={album.children}>{renderAlbum}</Collection>}
    </TreeItem>
  );

  return (
    <div className="rap-sidebar" inert={!isVisible}>
      <h2>Photothèque</h2>
      <Tree
        aria-label="Albums"
        selectionMode="single"
        disallowEmptySelection
        selectionBehavior="replace"
        selectedKeys={[selectedAlbum]}
        onSelectionChange={keys => onSelectionChange([...keys][0] as string)}
        dragAndDropHooks={dragAndDropHooks}
        className="rap-sidebar-Tree">
        <TreeItem id="library" textValue="Toutes les photos" className="rap-sidebar-TreeItem">
          <TreeItemContent>Toutes les photos</TreeItemContent>
        </TreeItem>
        <Collection items={albums}>{renderAlbum}</Collection>
      </Tree>
    </div>
  );
}
