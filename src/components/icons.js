/**
 * Équivalents React Native des icônes lucide-react du prototype.
 * On garde exactement les mêmes noms pour que les écrans se lisent
 * comme le fichier de référence.
 */
import React from 'react';
/* Chaque famille par son SOUS-CHEMIN, jamais par l'index
   (2c-3b-4b, étape 0, décision 6 du propriétaire) : l'index charge les
   quinze familles d'icônes et leurs polices, dont Opus n'emploie que ces
   deux-là — environ 187 000 octets de moins dans le paquet du téléphone,
   et rien ne change à l'écran. `verifier-imports` refuse l'index partout. */
import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { C } from '../theme';

const mk = (Set, name) => function Icon({ size = 18, color = C.ink, style }) {
  return <Set name={name} size={size} color={color} style={style} />;
};

// Navigation / interface
export const Home = mk(Feather, 'home');
export const Search = mk(Feather, 'search');
export const PlusSquare = mk(Feather, 'plus-square');
export const MessageCircle = mk(Feather, 'message-circle');
export const User = mk(Feather, 'user');
export const ArrowLeft = mk(Feather, 'arrow-left');
export const Bell = mk(Feather, 'bell');
export const Mail = mk(Feather, 'mail');
export const X = mk(Feather, 'x');
export const Check = mk(Feather, 'check');
export const ChevronRight = mk(Feather, 'chevron-right');
export const ChevronDown = mk(Feather, 'chevron-down');
export const Eye = mk(Feather, 'eye');
export const EyeOff = mk(Feather, 'eye-off');
export const Send = mk(Feather, 'send');
export const Grid = mk(Feather, 'grid');
export const Play = mk(Feather, 'play');
export const Maximize = mk(Feather, 'maximize');
/* Pour DIRE qu'il y a du son. Le fil classique est muet : sans ce
   repère, un conseil en voix off ressemble à des lèvres qui bougent. */
export const Volume2 = mk(Feather, 'volume-2');
export const Move = mk(Feather, 'move');
export const Lock = mk(Feather, 'lock');
export const Calendar = mk(Feather, 'calendar');
export const Trash = mk(Feather, 'trash-2');
export const RefreshCw = mk(Feather, 'refresh-cw');
export const Music = mk(Feather, 'music');
export const Plus = mk(Feather, 'plus');
export const CornerDownRight = mk(Feather, 'corner-down-right');

// Publication
export const Heart = function Heart({ size = 18, color = C.ink, filled = false }) {
  return <MaterialCommunityIcons name={filled ? 'heart' : 'heart-outline'} size={size} color={color} />;
};
export const Bookmark = function Bookmark({ size = 18, color = C.ink, filled = false }) {
  return <MaterialCommunityIcons name={filled ? 'bookmark' : 'bookmark-outline'} size={size} color={color} />;
};
export const Share2 = mk(Feather, 'share-2');
export const MessageSquare = mk(Feather, 'message-square');
export const MapPin = mk(Feather, 'map-pin');
export const Star = mk(MaterialCommunityIcons, 'star');
export const BadgeCheck = mk(MaterialCommunityIcons, 'check-decagram');

// Métiers / BTP
export const HardHat = mk(MaterialCommunityIcons, 'hard-hat');
export const Hammer = mk(MaterialCommunityIcons, 'hammer');
export const Wrench = mk(MaterialCommunityIcons, 'wrench');
export const Paintbrush = mk(MaterialCommunityIcons, 'brush');

// Création
export const Camera = mk(Feather, 'camera');
export const ImageIcon = mk(Feather, 'image');
/* LE TROMBONE, et pas une feuille de papier : c'est le signe universel de
   « joindre quelque chose ». Une icône de document laissait croire qu'on ne
   pouvait envoyer que des fichiers — c'est ce qu'a relevé le propriétaire le
   04/10/2026, alors qu'il voulait envoyer une photo. */
export const Paperclip = mk(Feather, 'paperclip');
/* La Place des pros : une annonce qu'on lance à la cantonade. */
export const Megaphone = mk(MaterialCommunityIcons, 'bullhorn-outline');
export const VideoIcon = mk(Feather, 'video');
export const TypeIcon = mk(Feather, 'type');
export const Layers = mk(Feather, 'layers');
export const Lightbulb = mk(MaterialCommunityIcons, 'lightbulb-outline');

// Contact / vérification
export const Phone = mk(Feather, 'phone');
export const FileText = mk(Feather, 'file-text');
export const Users = mk(Feather, 'users');
/* LE CARNET DE CLIENTS (section 41). `Building` distingue une entreprise
   d'un particulier d'un seul regard, et `Archive` dit qu'une fiche sort de
   la liste sans être supprimée — l'inverse de `Trash`, qui est définitif.
   Les trois sont des icônes du projet : j'avais d'abord importé
   `lucide-react-native`, qui n'est PAS une dépendance d'Opus. */
export const Building = mk(MaterialCommunityIcons, 'office-building-outline');
export const Archive = mk(Feather, 'archive');
export const ArchiveRestore = mk(MaterialCommunityIcons, 'archive-arrow-up-outline');
export const ShieldCheck = mk(MaterialCommunityIcons, 'shield-check');
export const ShieldX = mk(MaterialCommunityIcons, 'shield-off');
export const ClipboardCheck = mk(MaterialCommunityIcons, 'clipboard-check-outline');
export const Sparkles = mk(MaterialCommunityIcons, 'auto-fix');

// SOS / urgences
export const Zap = mk(Feather, 'zap');
export const Key = mk(Feather, 'key');
export const Thermometer = mk(Feather, 'thermometer');
export const AlertTriangle = mk(Feather, 'alert-triangle');
export const WifiOff = mk(Feather, 'wifi-off');

/* Modération et droits des personnes (section 13 du schéma). */
export const Flag = mk(Feather, 'flag');
export const Info = mk(Feather, 'info');
export const MoreHorizontal = mk(Feather, 'more-horizontal');
export const Download = mk(Feather, 'download');
export const Scale = mk(MaterialCommunityIcons, 'scale-balance');
export const Clock = mk(Feather, 'clock');
export const Navigation = mk(Feather, 'navigation');
export const ChevronLeft = mk(Feather, 'chevron-left');
/* Les deux flèches « année » du calendrier (étape 2b-6, T30) : une date de
   fin de signe de qualité à quatre ans ne se cherche pas mois par mois. */
export const ChevronsLeft = mk(Feather, 'chevrons-left');
export const ChevronsRight = mk(Feather, 'chevrons-right');

/* Corriger le texte d'une publication ou d'un commentaire (section 20 de
   schema.sql : le texte seulement, jamais les photos ni les compteurs). */
export const Edit = mk(Feather, 'edit-2');
