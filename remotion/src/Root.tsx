import { RIM_COMPLETO_FRAMES, RimCompleto } from "./episodes/rim08/Completo";
import { MIOPIA_COMPLETO_FRAMES, MiopiaCompleto } from "./episodes/miopia10/Completo";
import { APENDICITE_COMPLETO_FRAMES, ApendiciteCompleto } from "./episodes/apendicite06/Completo";
import { APENDICITE_BLOCO1_FRAMES, ApendiciteBloco1 } from "./episodes/apendicite06/Bloco1";
import { APENDICITE_CENA1_FRAMES, ApendiciteCena1 } from "./episodes/apendicite06/Cena1";
import { APENDICITE_CENA2_FRAMES, ApendiciteCena2 } from "./episodes/apendicite06/Cena2";
import { APENDICITE_CENA3_FRAMES, ApendiciteCena3 } from "./episodes/apendicite06/Cena3";
import { APENDICITE_CENA4_FRAMES, ApendiciteCena4 } from "./episodes/apendicite06/Cena4";
import { APENDICITE_CENA5_FRAMES, ApendiciteCena5 } from "./episodes/apendicite06/Cena5";
import { APENDICITE_CENA6_FRAMES, ApendiciteCena6 } from "./episodes/apendicite06/Cena6";
import { SequenciaBalao, SequenciaStent, SequenciaMas, SequenciaCroche, EstudoBalaoStent, FRAMES_BALAO, FRAMES_STENT, FRAMES_MAS, FRAMES_CROCHE } from "./episodes/stent03/BalaoStent";
import { PlanoCateter, EstudoPlanoCateter, FRAMES_CATETER } from "./episodes/stent03/PlanoCateter";
import { EstudoPuncao, SequenciaPuncao, FRAMES_PUNCAO } from "./episodes/stent03/Puncao";
import { EstudoAcesso } from "./episodes/stent03/Acesso";
import { Composition, Folder, Still } from "remotion";
import { STENT_CORTE5_FRAMES, StentCorte5 } from "./episodes/stent03/StentCorte5";
import { STENT_CORTE4_FRAMES, StentCorte4 } from "./episodes/stent03/StentCorte4";
import { STENT_CORTE3_FRAMES, StentCorte3 } from "./episodes/stent03/StentCorte3";
import { STENT_CORTE2_FRAMES, StentCorte2 } from "./episodes/stent03/StentCorte2";
import { STENT_CORTE1_FRAMES, StentCorte1 } from "./episodes/stent03/StentCorte1";
import { Consultorio } from "./episodes/stent03/Consultorio";
import { CorpoCast, FaceCast } from "./brand/FacesCast";
import { Cast3DSheet } from "./brand/Cast3DSheet";
import { Cast3DSheetV3, MouthSheetV3 } from "./brand/CastV3Sheets";
import { FALAS_MACA, FalaMaca, falaMacaFrames } from "./brand/FalaMaca";
import { CenarioTeste, ExpressoesMaca, EXPRESSOES_FRAMES, MacaTeste } from "./brand/CenarioTeste";
import { LensProbe } from "./episodes/vesicula3d/LensProbe";
import { MergulhoLupa, MERGULHO_FRAMES } from "./brand/MergulhoLupa";
import { SpeechTest, speechFrames } from "./brand/SpeechTest";
import { CAST_SPEECH_FRAMES, CastSpeechTest } from "./brand/CastSpeechTest";
import { CorpoTeste } from "./brand/CorpoTeste";
import { ExpressionsSheet, OrgansSheet } from "./brand/Cast3DExtras";
import { CastSheet } from "./brand/CastSheet";
import { LupaSheet } from "./brand/LupaSheet";
import { NicoEncanador, FRAMES_NICO_ENCANADOR } from "./episodes/stent03/NicoEncanador";
import { Corte1Stent03, CORTE1_FRAMES } from "./episodes/stent03/Corte1";
import { Lab } from "./episodes/vesicula3d/Lab";
import { EstudoOlho } from "./episodes/catarata05/Estudo";
import { EstudoArteria } from "./episodes/stent03/Arteria";
import { EstudoInstrumentos } from "./episodes/stent03/Instrumentos";
import { EstudoCoracao } from "./episodes/stent03/Coracao";
import { EstudoModelos } from "./episodes/stent03/ModelosBlender";
import { EstudoBraco } from "./episodes/stent03/Braco";
import { EstudoPaciente } from "./episodes/catarata05/Paciente";
import { Capa05 } from "./episodes/catarata05/Capa";
import { Mergulho05, MERGULHO05_FRAMES } from "./episodes/catarata05/Mergulho";
import { Anestesia05, ANESTESIA05_FRAMES, Anestesia05Estudo } from "./episodes/catarata05/Anestesia";
import { Calmante05, CALMANTE05_FRAMES } from "./episodes/catarata05/Calmante";
import { Incisao05, INCISAO05_FRAMES } from "./episodes/catarata05/Incisao";
import { Rexe05, REXE05_FRAMES } from "./episodes/catarata05/Rexe";
import { Hidro05, HIDRO05_FRAMES } from "./episodes/catarata05/Hidro";
import { Faco05, FACO05_FRAMES } from "./episodes/catarata05/Faco";
import { LenteEntra05, LENTE_ENTRA05_FRAMES } from "./episodes/catarata05/LenteEntra";
import { LenteAbre05, LENTE_ABRE05_FRAMES } from "./episodes/catarata05/LenteAbre";
import { SemPontos05, SEM_PONTOS05_FRAMES } from "./episodes/catarata05/SemPontos";
import { NicoPonto05, NICO_PONTO05_FRAMES } from "./episodes/catarata05/NicoPonto";
import { Depois05, DEPOIS05_FRAMES } from "./episodes/catarata05/Depois";
import { Aviso05, AVISO05_FRAMES, Cta05, CTA05_FRAMES } from "./episodes/catarata05/Final";
import { Gancho05, GANCHO05_FRAMES } from "./episodes/catarata05/Gancho";
import { Canal05, CANAL05_FRAMES } from "./episodes/catarata05/Canal";
import { Episodio05, EPISODIO05_FRAMES } from "./episodes/catarata05/Episodio";
import { TesteLupaFaco, TesteLupaIncisao } from "./episodes/catarata05/JanelaLupa";
import { Turvo05, TURVO05_FRAMES } from "./episodes/catarata05/Turvo";
import { Cover3D as Cover } from "./covers/Cover3D";
import coversData from "./covers/covers.json";
import { CataractEpisode } from "./cataract/CataractEpisode";
import { DURATION, FPS, HEIGHT, WIDTH } from "./cataract/timeline";
import { EPISODES, type EpisodeId } from "./episodes";
import { calculateReelsMetadata, ReelsEpisode } from "./reels/ReelsEpisode";

// Vertical episodes (1080x1920, 30 fps). Each entry points to the registry in src/episodes/.
const vertical: { folder: string; episode: EpisodeId; comps: { id: string; lang: "pt" | "en"; voice: boolean }[] }[] = [
  {
    folder: "Reels-Catarata",
    episode: "catarata",
    comps: [
      { id: "Reels-Catarata-PT-Voz", lang: "pt", voice: true },
      { id: "Reels-Catarata-PT-Legendas", lang: "pt", voice: false },
      { id: "Reels-Cataract-EN-Voice", lang: "en", voice: true },
      { id: "Reels-Cataract-EN-Captions", lang: "en", voice: false },
    ],
  },
  {
    folder: "Reels-Catarata3D",
    episode: "catarata3d",
    comps: [
      { id: "Reels-Catarata3D-PT-Voz", lang: "pt", voice: true },
      { id: "Reels-Catarata3D-PT-Legendas", lang: "pt", voice: false },
      { id: "Reels-Cataract3D-EN-Voice", lang: "en", voice: true },
      { id: "Reels-Cataract3D-EN-Captions", lang: "en", voice: false },
    ],
  },
  {
    folder: "Shorts-Stent",
    episode: "stent",
    comps: [
      { id: "Shorts-Stent-PT-Voz", lang: "pt", voice: true },
      { id: "Shorts-Stent-PT-Legendas", lang: "pt", voice: false },
    ],
  },
  {
    folder: "Shorts-Vesicula",
    episode: "vesicula",
    comps: [
      { id: "Shorts-Vesicula-PT-Voz", lang: "pt", voice: true },
      { id: "Shorts-Vesicula-PT-Legendas", lang: "pt", voice: false },
    ],
  },
  {
    folder: "Shorts-Vesicula3D",
    episode: "vesicula3d",
    comps: [
      { id: "Shorts-Vesicula3D-PT-Voz", lang: "pt", voice: true },
      { id: "Shorts-Vesicula3D-PT-Legendas", lang: "pt", voice: false },
    ],
  },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Ep08-Rim">
        <Composition id="Rim-Completo" component={RimCompleto} width={1080} height={1920} fps={30} durationInFrames={RIM_COMPLETO_FRAMES} defaultProps={{}} />
      </Folder>
      <Folder name="Ep10-Miopia">
        <Composition id="Miopia-Completo" component={MiopiaCompleto} width={1080} height={1920} fps={30} durationInFrames={MIOPIA_COMPLETO_FRAMES} defaultProps={{}} />
      </Folder>
      <Folder name="Ep06-Apendicite">
        <Composition id="Apendicite-Completo" component={ApendiciteCompleto} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_COMPLETO_FRAMES} defaultProps={{}} />
        <Composition id="Apendicite-Bloco1" component={ApendiciteBloco1} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_BLOCO1_FRAMES} defaultProps={{ trilha: true }} />
        <Composition id="Apendicite-Cena1" component={ApendiciteCena1} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_CENA1_FRAMES} defaultProps={{}} />
        <Composition id="Apendicite-Cena2" component={ApendiciteCena2} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_CENA2_FRAMES} defaultProps={{}} />
        <Composition id="Apendicite-Cena3" component={ApendiciteCena3} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_CENA3_FRAMES} defaultProps={{}} />
        <Composition id="Apendicite-Cena4" component={ApendiciteCena4} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_CENA4_FRAMES} defaultProps={{}} />
        <Composition id="Apendicite-Cena5" component={ApendiciteCena5} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_CENA5_FRAMES} defaultProps={{}} />
        <Composition id="Apendicite-Cena6" component={ApendiciteCena6} width={1080} height={1920} fps={30} durationInFrames={APENDICITE_CENA6_FRAMES} defaultProps={{}} />
      </Folder>
      <Folder name="Ep01-Catarata">
        <Composition id="Catarata-PT" component={CataractEpisode} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ lang: "pt" as const }} />
        <Composition id="Cataract-EN" component={CataractEpisode} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ lang: "en" as const }} />
      </Folder>
      <Folder name="Marca">
        <Still id="Instrumentos03-Estudo" component={EstudoInstrumentos} width={1080} height={1920} defaultProps={{}} />
        <Still id="Coracao03-Estudo" component={EstudoCoracao} width={1080} height={1920} defaultProps={{}} />
        <Still id="Modelos03-Estudo" component={EstudoModelos} width={1080} height={1920} defaultProps={{}} />
        <Still id="Puncao03-Estudo" component={EstudoPuncao} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Balao03-Sequencia" component={SequenciaBalao} width={1080} height={1920} fps={30} durationInFrames={FRAMES_BALAO} defaultProps={{}} />
        <Composition id="Stent03-Sequencia" component={SequenciaStent} width={1080} height={1920} fps={30} durationInFrames={FRAMES_STENT} defaultProps={{}} />
        <Composition id="Croche03-Sequencia" component={SequenciaCroche} width={1080} height={1920} fps={30} durationInFrames={FRAMES_CROCHE} defaultProps={{}} />
        <Composition id="NicoEncanador03" component={NicoEncanador} width={1080} height={1920} fps={30} durationInFrames={FRAMES_NICO_ENCANADOR} defaultProps={{}} />
        <Still id="Consultorio03-Teste" component={Consultorio} width={1080} height={1920} defaultProps={{ cam: { position: [-4.6, 3.1, 1.7], target: [0.8, 1.72, 1.2], fov: 34 } }} />
        <Still id="Corpo-Cast" component={CorpoCast} width={1000} height={1400} defaultProps={{ quem: "nico", vista: "frente" }} />
        <Still id="Face-Cast" component={FaceCast} width={1200} height={1200} defaultProps={{ quem: "nico" }} />
        <Composition id="Stent-Corte5" component={StentCorte5} width={1080} height={1920} fps={30} durationInFrames={STENT_CORTE5_FRAMES} defaultProps={{}} />
        <Composition id="Stent-Corte4" component={StentCorte4} width={1080} height={1920} fps={30} durationInFrames={STENT_CORTE4_FRAMES} defaultProps={{}} />
        <Composition id="Stent-Corte3" component={StentCorte3} width={1080} height={1920} fps={30} durationInFrames={STENT_CORTE3_FRAMES} defaultProps={{}} />
        <Composition id="Stent-Corte2" component={StentCorte2} width={1080} height={1920} fps={30} durationInFrames={STENT_CORTE2_FRAMES} defaultProps={{}} />
        <Composition id="Stent-Corte1" component={StentCorte1} width={1080} height={1920} fps={30} durationInFrames={STENT_CORTE1_FRAMES} defaultProps={{}} />
        <Composition id="Corte1-Stent03" component={Corte1Stent03} width={1080} height={1920} fps={30} durationInFrames={CORTE1_FRAMES} defaultProps={{}} />
        <Composition id="Mas03-Sequencia" component={SequenciaMas} width={1080} height={1920} fps={30} durationInFrames={FRAMES_MAS} defaultProps={{}} />
        <Still id="BalaoStent03-Estudo" component={EstudoBalaoStent} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Cateter03-Sequencia" component={PlanoCateter} width={1080} height={1920} fps={30} durationInFrames={FRAMES_CATETER} defaultProps={{}} />
        <Still id="Cateter03-Estudo" component={EstudoPlanoCateter} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Puncao03-Sequencia" component={SequenciaPuncao} width={1080} height={1920} fps={30} durationInFrames={FRAMES_PUNCAO} defaultProps={{}} />
        <Still id="Acesso03-Estudo" component={EstudoAcesso} width={1080} height={1920} defaultProps={{}} />
        <Still id="Braco03-Estudo" component={EstudoBraco} width={1080} height={1920} defaultProps={{}} />
        <Still id="Arteria03-Estudo" component={EstudoArteria} width={1080} height={1920} defaultProps={{}} />
        <Still id="Elenco-ficha" component={CastSheet} width={2400} height={1000} />
        <Still id="Elenco-3D-ficha" component={Cast3DSheet} width={2400} height={1000} />
        <Still id="Elenco-3D-v2-ficha" component={Cast3DSheet} width={2400} height={1000} defaultProps={{ v2: true }} />
        <Still id="Expressoes-3D" component={ExpressionsSheet} width={2400} height={1000} />
        <Still id="Elenco-3D-v3-ficha" component={Cast3DSheetV3} width={2400} height={1000} defaultProps={{}} />
        <Still id="Elenco-3D-v3-translucido" component={Cast3DSheetV3} width={2400} height={1000} defaultProps={{ bodyOpacity: 0.3, title: "Corpo translúcido (bodyOpacity 0,3)" }} />
        <Still id="Elenco-3D-v3-braco" component={Cast3DSheetV3} width={2400} height={1000} defaultProps={{ raise: true, expression: "happy" as const, title: "Lupa levanta a lupa + expressão happy" }} />
        <Still id="Elenco-3D-v3-pose-teste" component={Cast3DSheetV3} width={2400} height={1000} defaultProps={{ stress: true, title: "Pose exagerada: nada pode ficar para trás" }} />
        {FALAS_MACA.map((f) => (
          <Composition key={f.nome} id={`Fala-Maca-${f.nome}`} component={FalaMaca} durationInFrames={falaMacaFrames(f.nome)} fps={30} width={720} height={720} defaultProps={{ nome: f.nome }} />
        ))}
        <Composition id="Expressoes-Maca"component={ExpressoesMaca} durationInFrames={EXPRESSOES_FRAMES} fps={30} width={720} height={720} defaultProps={{}} />
        <Still id="Maca-Teste"component={MacaTeste} width={1920} height={1080} defaultProps={{}} />
        <Still id="Cenario-Sala-Teste" component={CenarioTeste} width={1920} height={1080} defaultProps={{}} />
        <Still id="Cenario-Centro-Teste" component={CenarioTeste} width={1920} height={1080} defaultProps={{ cenario: "cenario_centro_v1" as const, cam: { position: [0, 2.8, 8.5] as [number, number, number], target: [0, 1.4, 0] as [number, number, number], fov: 42 }, hide: ["Ceiling", "CeilPanel"] }} />
        <Still id="Bocas-3D-v3"component={MouthSheetV3} width={2400} height={1500} defaultProps={{}} />
        <Composition id="Fala-Teste-Elenco" component={CastSpeechTest} durationInFrames={CAST_SPEECH_FRAMES} fps={30} width={1920} height={1080} />
        <Composition id="Fala-Teste-PT" component={SpeechTest} durationInFrames={speechFrames("pt")} fps={30} width={1080} height={1350} defaultProps={{ lang: "pt" as const }} />
        <Composition id="Fala-Teste-EN" component={SpeechTest} durationInFrames={speechFrames("en")} fps={30} width={1080} height={1350} defaultProps={{ lang: "en" as const }} />
        <Composition id="Mergulho-Lupa-Teste" component={MergulhoLupa} durationInFrames={MERGULHO_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Still id="Lupa-Lente-Medida" component={LensProbe} width={1080} height={1920} defaultProps={{ id: "lupa_v3" as const }} />
        <Composition id="Corpo-Teste-15s" component={CorpoTeste} durationInFrames={450} fps={30} width={1080} height={1920} />
        <Still id="Orgaos-3D" component={OrgansSheet} width={1600} height={1000} />
        <Still id="Lupa-trajes" component={LupaSheet} width={1920} height={1080} />
        <Still id="Vesicula3D-Lab" component={Lab} width={1080} height={1920} defaultProps={{ items: [{ id: "nico" as const }], cam: { position: [0, 1.2, -4] as [number, number, number], target: [0, 1.2, 0] as [number, number, number], fov: 40 } }} />
      </Folder>
      <Folder name="Ep05-Estudos">
        <Still id="Olho05-Estudo" component={EstudoOlho} width={1080} height={1920} defaultProps={{ vista: "corte" as const }} />
        <Still id="Paciente05-Estudo" component={EstudoPaciente} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Mergulho05" component={Mergulho05} durationInFrames={MERGULHO05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Turvo05" component={Turvo05} durationInFrames={TURVO05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Still id="Anestesia05-Estudo" component={Anestesia05Estudo} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Anestesia05" component={Anestesia05} durationInFrames={ANESTESIA05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Calmante05" component={Calmante05} durationInFrames={CALMANTE05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Incisao05" component={Incisao05} durationInFrames={INCISAO05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Rexe05" component={Rexe05} durationInFrames={REXE05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Hidro05" component={Hidro05} durationInFrames={HIDRO05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Faco05" component={Faco05} durationInFrames={FACO05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="LenteEntra05" component={LenteEntra05} durationInFrames={LENTE_ENTRA05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="LenteAbre05" component={LenteAbre05} durationInFrames={LENTE_ABRE05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="SemPontos05" component={SemPontos05} durationInFrames={SEM_PONTOS05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="NicoPonto05" component={NicoPonto05} durationInFrames={NICO_PONTO05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Depois05" component={Depois05} durationInFrames={DEPOIS05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Aviso05" component={Aviso05} durationInFrames={AVISO05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Cta05" component={Cta05} durationInFrames={CTA05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Gancho05" component={Gancho05} durationInFrames={GANCHO05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Canal05" component={Canal05} durationInFrames={CANAL05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="Catarata05-PT" component={Episodio05} durationInFrames={EPISODIO05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ lingua: "pt" as const }} />
        <Composition id="LupaIncisao05-Teste" component={TesteLupaIncisao} durationInFrames={INCISAO05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="LupaFaco05-Teste" component={TesteLupaFaco} durationInFrames={FACO05_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Still id="Capa05" component={Capa05} width={1080} height={1920} defaultProps={{}} />
      </Folder>
      <Folder name="Capas">
        {coversData.covers.flatMap((c) =>
          (["pt", "en"] as const).flatMap((lang) => [
            <Still
              key={`${c.id}-${lang}-v`}
              id={`Capa-${c.id}-${lang}-vertical`}
              component={Cover}
              width={1080}
              height={1920}
              defaultProps={{ line1: c[lang][0], line2: c[lang][1], mouth: c.mouth as "smile" | "open", cloudy: "cloudy" in c ? Boolean((c as { cloudy?: boolean }).cloudy) : false }}
            />,
            <Still
              key={`${c.id}-${lang}-w`}
              id={`Capa-${c.id}-${lang}-wide`}
              component={Cover}
              width={1280}
              height={720}
              defaultProps={{ line1: c[lang][0], line2: c[lang][1], mouth: c.mouth as "smile" | "open", cloudy: "cloudy" in c ? Boolean((c as { cloudy?: boolean }).cloudy) : false }}
            />,
          ]),
        )}
      </Folder>
      {vertical.map((v) => (
        <Folder key={v.folder} name={v.folder}>
          {v.comps.map((r) => (
            <Composition
              key={r.id}
              id={r.id}
              component={ReelsEpisode}
              durationInFrames={EPISODES[v.episode].tl.duration}
              fps={30}
              width={1080}
              height={1920}
              defaultProps={{ episode: v.episode, lang: r.lang, voice: r.voice }}
              calculateMetadata={calculateReelsMetadata}
            />
          ))}
        </Folder>
      ))}
    </>
  );
};
