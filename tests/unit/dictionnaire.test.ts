import {describe, expect, it} from 'vitest';
import {construireDictionnaire, motsCommuns, normaliser} from '../../scripts/lib/filtre-dictionnaire.mjs';
import {DICTIONNAIRE, DICTIONNAIRE_MOTS} from '../../src/utils/dictionnaire';

describe('filtre du dictionnaire du mot le plus long', () => {
    it('normalise les mots : minuscules, sans accent, œ → oe', () => {
        expect(normaliser('Œuf')).toBe('oeuf');
        expect(normaliser('écrît')).toBe('ecrit');
    });

    it('garde les noms, les adjectifs et les infinitifs, sans accent ni casse', () => {
        const mots = construireDictionnaire({
            lignes: [
                {ortho: 'écrire', cgram: 'VER', infover: 'inf;'},
                {ortho: 'cœur', cgram: 'NOM'},
                {ortho: 'été', cgram: 'NOM'},
            ],
            noms: {},
        });
        expect(mots).toEqual(['COEUR', 'ECRIRE', 'ETE']);
    });

    it('écarte les formes conjuguées, mais garde les pluriels, les féminins et les infinitifs', () => {
        const mots = construireDictionnaire({
            lignes: [
                {ortho: 'chanter', cgram: 'VER', infover: 'inf;'},
                {ortho: 'chante', cgram: 'VER', infover: 'ind:pre:1s;'},
                {ortho: 'chantes', cgram: 'VER', infover: 'ind:pre:2s;'},
                {ortho: 'chant', cgram: 'NOM'},
                {ortho: 'chants', cgram: 'NOM'},
                {ortho: 'mangeait', cgram: 'VER', infover: 'ind:imp:3s;'},
                {ortho: 'chevaux', cgram: 'NOM'},
                {ortho: 'grande', cgram: 'ADJ'},
                {ortho: 'grandes', cgram: 'ADJ'},
            ],
            noms: {},
        });
        expect(mots).toEqual(['CHANT', 'CHANTER', 'CHANTS', 'CHEVAUX', 'GRANDE', 'GRANDES']);
    });

    it('accepte les participes passés et présents des verbes, sans accent', () => {
        const mots = construireDictionnaire({
            lignes: [
                {ortho: 'manger', cgram: 'VER', infover: 'inf;'},
                {ortho: 'mangé', cgram: 'VER', infover: 'par:pas:m:s;'},
                {ortho: 'mangée', cgram: 'VER', infover: 'par:pas:f:s;'},
                {ortho: 'mangeant', cgram: 'VER', infover: 'par:pre;'},
                {ortho: 'mangeait', cgram: 'VER', infover: 'ind:imp:3s;'},
            ],
            noms: {},
        });
        expect(mots).toEqual(['MANGE', 'MANGEANT', 'MANGEE', 'MANGER']);
    });

    it('garde une forme qui est aussi un infinitif, même si Lexique liste d’autres lectures', () => {
        const mots = construireDictionnaire({
            lignes: [{ortho: 'abandonner', cgram: 'VER', infover: 'ind:pre:2p;inf;'}],
            noms: {},
        });
        expect(mots).toEqual(['ABANDONNER']);
    });

    it('écarte les noms propres, sauf les mots qui ont aussi une autre lecture', () => {
        const mots = construireDictionnaire({
            lignes: [
                {ortho: 'abeille', cgram: 'NOM'},
                {ortho: 'paris', cgram: 'NOM'},
                {ortho: 'rose', cgram: 'NOM'},
                {ortho: 'rose', cgram: 'ADJ'},
            ],
            noms: {paris: 'pxsc', rose: 'p'},
        });
        expect(mots).toEqual(['ABEILLE', 'ROSE']);
    });

    it('garde un nom commun qui est aussi un nom de famille, mais pas un prénom ni un lieu', () => {
        const mots = construireDictionnaire({
            lignes: [
                {ortho: 'maison', cgram: 'NOM'},
                {ortho: 'poisson', cgram: 'NOM'},
                {ortho: 'marie', cgram: 'NOM'},
                {ortho: 'paris', cgram: 'NOM'},
            ],
            noms: {maison: 's', poisson: 's', marie: 'g', paris: 'pxsc'},
            communs: new Set(['maison', 'poisson', 'marie']),
        });
        expect(mots).toEqual(['MAISON', 'POISSON']);
    });

    it('garde un mot courant qui est aussi un prénom si la liste des acceptions le demande', () => {
        const mots = construireDictionnaire({
            lignes: [
                {ortho: 'fleur', cgram: 'NOM'},
                {ortho: 'claude', cgram: 'NOM'},
            ],
            noms: {fleur: 'g', claude: 'gsc'},
            communs: new Set(['fleur', 'claude']),
            acceptions: new Set(['fleur']),
        });
        expect(mots).toEqual(['FLEUR']);
    });

    it('écarte les mots sans voyelle, et les mots de la liste de rejets', () => {
        const mots = construireDictionnaire({
            lignes: [
                {ortho: 'mr', cgram: 'NOM'},
                {ortho: 'cm', cgram: 'NOM'},
                {ortho: 'by', cgram: 'NOM'},
                {ortho: 'lynx', cgram: 'NOM'},
            ],
            noms: {},
            rejets: new Set(['by']),
        });
        expect(mots).toEqual(['LYNX']);
    });

    it('repère les mots courants de pos.json, en ignorant les mots sans catégorie courante', () => {
        const communs = motsCommuns({maison: ['noun', 'adjective'], être: ['verb'], paris: [], symbole: ['symbol']});
        expect([...communs].sort()).toEqual(['etre', 'maison']);
    });

    it('écarte les symboles, les catégories vides, les mots composés, et ne garde que 2 à 10 lettres', () => {
        const mots = construireDictionnaire({
            lignes: [
                {ortho: 'a', cgram: 'NOM'},
                {ortho: 'ab', cgram: 'NOM'},
                {ortho: 'anticonstitutionnellement', cgram: 'ADV'},
                {ortho: 'porte-plume', cgram: 'NOM'},
                {ortho: "aujourd'hui", cgram: 'ADV'},
                {ortho: 'arc en ciel', cgram: 'NOM'},
                {ortho: 'kg', cgram: '='},
                {ortho: 'bonjour', cgram: 'ONO'},
            ],
            noms: {},
        });
        expect(mots).toEqual(['AB', 'BONJOUR']);
    });
});

describe('liste de mots intégrée au jeu', () => {
    it('ne contient que des mots de 2 à 10 lettres A à Z, sans doublon', () => {
        expect(DICTIONNAIRE.every(mot => /^[A-Z]{2,10}$/.test(mot))).toBe(true);
        expect(DICTIONNAIRE_MOTS.size).toBe(DICTIONNAIRE.length);
    });

    it('accepte les mots courants, y compris les formes fléchies et les infinitifs', () => {
        expect(DICTIONNAIRE_MOTS.has('ECRIRE')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('ABOMINER')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('TOMATES')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('RENARDES')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('ACTUELLE')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('CIEUX')).toBe(true);
    });

    it('refuse les formes conjuguées, les noms propres et les sigles', () => {
        expect(DICTIONNAIRE_MOTS.has('SONT')).toBe(false);
        expect(DICTIONNAIRE_MOTS.has('PARIS')).toBe(false);
        expect(DICTIONNAIRE_MOTS.has('MR')).toBe(false);
        expect(DICTIONNAIRE_MOTS.has('CM')).toBe(false);
        expect(DICTIONNAIRE_MOTS.has('MME')).toBe(false);
        expect(DICTIONNAIRE_MOTS.has('ADP')).toBe(false);
        expect(DICTIONNAIRE_MOTS.has('CLAUDE')).toBe(false);
    });

    it('garde les noms communs que la liste de noms propres contient aussi', () => {
        expect(DICTIONNAIRE_MOTS.has('MAISON')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('POISSON')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('LYNX')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('FLEUR')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('REINE')).toBe(true);
    });
});
