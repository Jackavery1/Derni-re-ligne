import { GAMMES, NIVEAUX_SYNTHESE } from './audio-donnees.js';
import { obtenirConfigMusiqueBiome } from './audio-fallback-biomes.js';
import { choisirPiste, creerMethodesMusiqueFichier } from './audio-fichiers-musique.js';

/** Piste du titre et de la carte (assets/musique/menu_titre). */
export const PISTE_MENU = 'menu_titre';

const niveauSynthese = (/** @type {string} */ biomeId) => NIVEAUX_SYNTHESE[biomeId] ?? 1;

function genererSequence(config, biomeId, noteVersFreq) {
    const gamme = GAMMES[config.gamme] ?? GAMMES.dorien;
    return config.melodie.map((idx) => {
        if (idx === null) return null;
        const demiTon = gamme[idx % gamme.length];
        return noteVersFreq(demiTon, idx >= gamme.length ? 1 : 0, biomeId);
    });
}

function genererSequenceBasse(config, biomeId, noteVersFreq) {
    if (!config.basseLine || !config.basse) return null;
    const gamme = GAMMES[config.gamme] ?? GAMMES.dorien;
    return config.basseLine.map((idx) => {
        if (idx === null) return null;
        const demiTon = gamme[idx % gamme.length];
        return noteVersFreq(demiTon, -1, biomeId);
    });
}

export function creerMethodesMusique({ calculerTempoActuel, noteVersFreq, obtenirMultMusique }) {
    const methodesFichier = creerMethodesMusiqueFichier();
    const multMusique = () => (typeof obtenirMultMusique === 'function' ? obtenirMultMusique() : 1);
    return /** @type {any} */ ({
        ...methodesFichier,
        /** @type {string | null} Section jouée en campagne (voir sections-musique.js). */
        sectionMusique: null,
        jouerNoteMusique(freq, config, volume) {
            if (!this.ctx || !this.gainMusique || this.muet) return;
            if (this.ctx.state === 'suspended') this.ctx.resume();

            const ctx = this.ctx;
            const t = ctx.currentTime;
            const adsr = config.adsr;
            const tempo = calculerTempoActuel(config.tempo);
            const dur = config.tenueNote ? (60 / tempo) * 1.8 : (60 / tempo) * 0.85;

            const osc = ctx.createOscillator();
            osc.type = config.timbre;
            osc.frequency.value = freq;

            let noeudSource = osc;
            if (config.filtreFreq) {
                const filtre = ctx.createBiquadFilter();
                filtre.type = 'lowpass';
                filtre.frequency.value = config.filtreFreq;
                filtre.Q.value = 1.5;
                osc.connect(filtre);
                noeudSource = filtre;
            }

            const env = ctx.createGain();
            env.gain.setValueAtTime(0, t);
            env.gain.linearRampToValueAtTime(volume, t + adsr.a);
            env.gain.linearRampToValueAtTime(volume * adsr.s, t + adsr.a + adsr.d);
            env.gain.setValueAtTime(volume * adsr.s, Math.max(t, t + dur - adsr.r));
            env.gain.linearRampToValueAtTime(0, t + dur);

            noeudSource.connect(env);
            env.connect(this.gainMusique);
            osc.start(t);
            osc.stop(t + dur + 0.01);

            if (config.harmonique) {
                this.jouerNoteSimple(freq * 2, config.timbre, config.volHarmonique, dur);
            }

            if (config.echoActif) {
                setTimeout(() => {
                    if (this.musiqueActive) {
                        this.jouerNoteSimple(freq, config.timbre, config.echoVolume, dur * 0.7);
                    }
                }, config.echoDelai * 1000);
            }
        },

        jouerBasse(freq, config, volume) {
            if (!this.ctx || !this.gainMusique || this.muet) return;
            const ctx = this.ctx;
            const t = ctx.currentTime;
            const tempo = calculerTempoActuel(config.tempo);
            const dur = (60 / tempo) * 1.6;

            const osc = ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.value = freq;

            const filtre = ctx.createBiquadFilter();
            filtre.type = 'lowpass';
            filtre.frequency.value = 400;
            filtre.Q.value = 0.8;
            osc.connect(filtre);

            const env = ctx.createGain();
            env.gain.setValueAtTime(0, t);
            env.gain.linearRampToValueAtTime(volume, t + 0.01);
            env.gain.linearRampToValueAtTime(volume * 0.6, t + 0.08);
            env.gain.setValueAtTime(volume * 0.6, Math.max(t, t + dur - 0.1));
            env.gain.linearRampToValueAtTime(0, t + dur);

            filtre.connect(env);
            env.connect(this.gainMusique);
            osc.start(t);
            osc.stop(t + dur + 0.01);
        },

        jouerNoteSimple(freq, timbre, volume, duree) {
            if (!this.ctx || !this.gainMusique || this.muet) return;
            const ctx = this.ctx;
            const t = ctx.currentTime;

            const osc = ctx.createOscillator();
            osc.type = timbre;
            osc.frequency.value = freq;

            const env = ctx.createGain();
            env.gain.setValueAtTime(0, t);
            env.gain.linearRampToValueAtTime(volume, t + 0.02);
            env.gain.linearRampToValueAtTime(0, t + duree);

            osc.connect(env);
            env.connect(this.gainMusique);
            osc.start(t);
            osc.stop(t + duree + 0.01);
        },

        /** Percussions de la section : la montée se resserre, le refrain cogne. */
        jouerRythmeSection(section, step) {
            if (!this.ctx || !this.gainMusique || this.muet) return;
            if (section === 'montee') {
                if (step % 4 === 0 || (step >= 8 && step % 2 === 0)) this.jouerPercussion(420, 0.1);
            } else if (section === 'refrain') {
                if (step % 4 === 0) this.jouerPercussion(130, 0.34);
                else if (step % 4 === 2) this.jouerPercussion(2400, 0.05);
            }
        },

        jouerPercussion(freq, volume) {
            const t = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const env = this.ctx.createGain();
            osc.type = freq > 1000 ? 'square' : 'sine';
            osc.frequency.setValueAtTime(freq, t);
            osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq / 3), t + 0.1);
            env.gain.setValueAtTime(volume, t);
            env.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
            osc.connect(env);
            env.connect(this.gainMusique);
            osc.start(t);
            osc.stop(t + 0.15);
        },

        tickerMusique() {
            if (!this.musiqueActive || this.muet || !this.configMusique) return;
            const config = this.configMusique;
            const step = this.stepActuel;
            const freq = this.sequenceActuelle[step];
            const freqB = this.seqBasse?.[step];

            const section = this.sectionMusique;
            if (freq !== null && freq !== undefined) {
                const attenuation = section === 'pont' ? 0.6 : 1;
                const volume = config.volumeMelodie * multMusique() * attenuation;
                this.jouerNoteMusique(freq, config, volume);
                if (section === 'refrain') {
                    this.jouerNoteSimple(freq * 2, config.timbre, volume * 0.35, 0.16);
                }
            }
            this.jouerRythmeSection(section, step);
            if (freqB !== null && freqB !== undefined) {
                this.jouerBasse(freqB, config, config.volumeBasse ?? 0.3);
            }

            this.stepActuel = (step + 1) % this.sequenceActuelle.length;

            if (this.stepActuel === 0) {
                const biomeId = this.biomeMusique;
                clearInterval(this.intervalMusique);
                this.intervalMusique = null;
                setTimeout(() => {
                    if (this.musiqueActive && biomeId) this.demarrerMusique(biomeId, true);
                }, 0);
            }
        },

        demarrerMusique(biomeId, conserverPosition = false) {
            if (biomeId === PISTE_MENU) {
                this.musiqueActive = false;
                this.demarrerMusiqueMenu();
                return;
            }
            const config = obtenirConfigMusiqueBiome(biomeId);
            if (!config) return;

            this.biomeMusique = biomeId;
            this.configMusique = config;

            if (!this.initialise || !this.ctx) return;
            if (this.ctx.state === 'suspended') this.ctx.resume();

            this.arreterLectureFichier();

            if (!conserverPosition) {
                clearInterval(this.intervalMusique);
                this.intervalMusique = null;
                this.stepActuel = 0;
            }

            this.sequenceActuelle = genererSequence(config, biomeId, noteVersFreq);
            this.seqBasse = genererSequenceBasse(config, biomeId, noteVersFreq);
            this.musiqueActive = true;
            if (!conserverPosition) this._enPauseMusique = false;
            const synthese = conserverPosition || !choisirPiste(biomeId, this.mondeMusique);
            this.niveauSynthese = synthese ? niveauSynthese(biomeId) : 1;

            if (this.gainMusique) {
                this.gainMusique.gain.cancelScheduledValues(this.ctx.currentTime);
                this.gainMusique.gain.value = this.volumeMusiqueReel();
            }

            const lancerSynthese = () => {
                if (this.intervalMusique) return;
                const msParStep = 60000 / calculerTempoActuel(config.tempo) / 4;
                this.tickerMusique();
                this.intervalMusique = setInterval(() => this.tickerMusique(), msParStep);
            };

            // La synthèse ne joue que si aucun fichier n'existe (ou s'il est illisible).
            if (synthese) {
                lancerSynthese();
                return;
            }
            void this.tenterMusiqueFichier(biomeId).then((/** @type {boolean} */ joue) => {
                if (joue || !this.musiqueActive || this.biomeMusique !== biomeId) return;
                this.niveauSynthese = niveauSynthese(biomeId);
                this.appliquerVolumes();
                lancerSynthese();
            });
        },

        /**
         * Musique du titre et de la carte : jouée seulement si le fichier existe.
         * @returns {boolean} true si la piste est lancée ou déjà en cours
         */
        demarrerMusiqueMenu() {
            if (!choisirPiste(PISTE_MENU)) return false;
            if (!this.initialise || !this.ctx) {
                this.attendreGestePourMenu();
                return false;
            }
            if (this.biomeMusique === PISTE_MENU && this.musiqueActive) return true;
            this.mondeMusique = null;
            this.arreterMusique(0);
            this.biomeMusique = PISTE_MENU;
            this.musiqueActive = true;
            this.niveauSynthese = 1;
            if (this.ctx.state === 'suspended') this.ctx.resume();
            void this.tenterMusiqueFichier(PISTE_MENU);
            return true;
        },

        /** Les navigateurs n'autorisent le son qu'après un premier geste. */
        attendreGestePourMenu() {
            if (this._gesteMenuAttendu || typeof document === 'undefined') return;
            this._gesteMenuAttendu = true;
            const surGeste = () => {
                document.removeEventListener('pointerdown', surGeste);
                document.removeEventListener('keydown', surGeste);
                this.init();
                const surMenu = document.querySelector(
                    '#ecran-titre.actif, #ecran-histoire-map.actif'
                );
                if (surMenu) this.demarrerMusiqueMenu();
            };
            document.addEventListener('pointerdown', surGeste);
            document.addEventListener('keydown', surGeste);
        },

        relancerIntervalleMusique() {
            if (!this.musiqueActive || !this.biomeMusique || !this.configMusique) return;
            if (!this.intervalMusique) return;
            clearInterval(this.intervalMusique);
            const msParStep = 60000 / calculerTempoActuel(this.configMusique.tempo) / 4;
            this.intervalMusique = setInterval(() => this.tickerMusique(), msParStep);
        },

        definirVolumePauseMusique(enPause) {
            if (!this.gainMusique || !this.ctx) return;
            this._enPauseMusique = enPause;
            this.gainMusique.gain.value = this.volumeMusiqueReel();
        },

        transitionMusique(biomeId) {
            if (!this.ctx) {
                this.demarrerMusique(biomeId);
                return;
            }
            this.biomeMusique = biomeId;
            this.arreterMusique(300, { conserverBiome: true });
            setTimeout(() => this.demarrerMusique(biomeId), 350);
        },

        jouerStingerBoss() {
            if (!this.ctx || !this.gainEffets || this.muet) return;
            const notes = [196, 247, 294];
            notes.forEach((freq, i) => {
                setTimeout(() => this.jouerNoteSimple(freq, 'square', 0.12, 0.22), i * 110);
            });
        },

        arreterMusique(fadeDuree = 0, options = {}) {
            this.sectionMusique = null;
            this.musiqueActive = false;
            clearInterval(this.intervalMusique);
            this.intervalMusique = null;
            this.arreterLectureFichier(fadeDuree);

            if (!this.gainMusique || !this.ctx) {
                if (!options.conserverBiome) {
                    this.biomeMusique = null;
                    this.configMusique = null;
                }
                return;
            }

            if (fadeDuree > 0) {
                const t = this.ctx.currentTime;
                this.gainMusique.gain.cancelScheduledValues(t);
                this.gainMusique.gain.setValueAtTime(this.gainMusique.gain.value, t);
                this.gainMusique.gain.linearRampToValueAtTime(0, t + fadeDuree / 1000);
                setTimeout(() => {
                    if (this.gainMusique) {
                        this.gainMusique.gain.value = this.volumeMusiqueReel();
                    }
                }, fadeDuree + 50);
            }

            if (!options.conserverBiome) {
                this.biomeMusique = null;
                this.configMusique = null;
            }
            this.stepActuel = 0;
        },
    });
}
