import {describe, expect, it} from 'vitest';
import {construireDictionnaire, normaliser} from '../../scripts/lib/filtre-dictionnaire.mjs';
import {DICTIONNAIRE, DICTIONNAIRE_MOTS} from '../../src/utils/dictionnaire';

describe('filtre du dictionnaire du mot le plus long', () => {
    it('normalise les mots : minuscules, sans accent, œ → oe', () => {
        expect(normaliser('Œuf')).toBe('oeuf');
        expect(normaliser('écrît')).toBe('ecrit');
    });

    it('garde les noms, les adjectifs et les infinitifs, sans accent ni casse', () => {
        const mots = construireDictionnaire({
            lemmes: {'écrire': ['verb'], 'cœur': ['noun'], 'Été': ['noun']},
            formes: {},
            noms: {},
        });
        expect(mots).toEqual(['COEUR', 'ECRIRE', 'ETE']);
    });

    it('écarte les formes conjuguées, mais garde les pluriels et féminins réguliers', () => {
        const mots = construireDictionnaire({
            lemmes: {chanter: ['verb'], chant: ['noun'], grand: ['adjective'], tomate: ['noun'], cheval: ['noun']},
            formes: {
                chante: 'chanter',
                chantes: 'chant',
                mangeait: 'manger',
                chants: 'chant',
                grandes: 'grand',
                tomates: 'tomate',
                chevaux: 'cheval',
            },
            noms: {},
        });
        expect(mots).toEqual(['CHANT', 'CHANTER', 'CHANTS', 'CHEVAL', 'CHEVAUX', 'GRAND', 'GRANDES', 'TOMATE', 'TOMATES']);
    });

    it('accepte le féminin et le pluriel féminin d’un nom ou d’un adjectif, même rattachés au masculin', () => {
        const mots = construireDictionnaire({
            lemmes: {renard: ['noun'], renarde: ['noun'], actuel: ['adjective']},
            formes: {renarde: 'renard', renardes: 'renard', actuelle: 'actuel', actuelles: 'actuel'},
            noms: {},
        });
        expect(mots).toEqual(['ACTUEL', 'ACTUELLE', 'ACTUELLES', 'RENARD', 'RENARDE', 'RENARDES']);
    });

    it('écarte le féminin et le pluriel féminin d’une forme verbale', () => {
        const mots = construireDictionnaire({
            lemmes: {chanter: ['verb'], chant: ['noun']},
            formes: {chante: 'chanter', chantes: 'chant'},
            noms: {},
        });
        expect(mots).toEqual(['CHANT', 'CHANTER']);
    });

    it('accepte les pluriels irréguliers de quelques noms', () => {
        const mots = construireDictionnaire({
            lemmes: {ciel: ['noun'], monsieur: ['noun']},
            formes: {},
            noms: {},
        });
        expect(mots).toEqual(['CIEL', 'CIEUX', 'MESSIEURS', 'MONSIEUR']);
    });

    it('accepte les participes passés et présents des verbes, sans accent', () => {
        const mots = construireDictionnaire({
            lemmes: {manger: ['verb']},
            formes: {mangé: 'manger', mangée: 'manger', mangeant: 'manger', mangeait: 'manger'},
            noms: {},
        });
        expect(mots).toEqual(['MANGE', 'MANGEANT', 'MANGEE', 'MANGER']);
    });

    it('écarte les noms propres, sauf les mots qui existent aussi comme nom commun', () => {
        const mots = construireDictionnaire({
            lemmes: {abeille: ['noun'], pari: ['noun']},
            formes: {paris: 'pari'},
            noms: {abeille: 's', paris: 'pxsc'},
        });
        expect(mots).toContain('ABEILLE');
        expect(mots).not.toContain('PARIS');
    });

    it('écarte les sigles, symboles et mots composés, et ne garde que 2 à 10 lettres', () => {
        const mots = construireDictionnaire({
            lemmes: {
                a: ['noun'],
                ab: ['noun'],
                anticonstitutionnellement: ['adverb'],
                'porte-plume': ['noun'],
                "aujourd'hui": ['adverb'],
                'arc en ciel': ['noun'],
                kg: ['symbol'],
                sos: ['abbreviation'],
                bonjour: ['interjection'],
            },
            formes: {},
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

    it('accepte les mots courants et refuse les formes conjuguées et les noms propres', () => {
        expect(DICTIONNAIRE_MOTS.has('ECRIRE')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('TOMATES')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('RENARDES')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('ACTUELLE')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('CIEUX')).toBe(true);
        expect(DICTIONNAIRE_MOTS.has('SONT')).toBe(false);
        expect(DICTIONNAIRE_MOTS.has('PARIS')).toBe(false);
    });
});
