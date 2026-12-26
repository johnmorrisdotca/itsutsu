import type { Say } from "@/lib/i18n/messages.types";
import type { SolveAlgorithm, SolveStage } from "@johnmorrisdotca/kyuubu";

/**
 * THE METHOD IN WORDS: the layer-by-layer solve Kyuubu works out
 * (`solveSteps`), as a person is taught it. Read by the cube's "Show me how"
 * (`CubeGuide`) and by the guide in Learn (`/learn/cube`), so the page that
 * teaches a step and the button that shows it say the same thing.
 *
 * White goes on the bottom and yellow on top, as the method keeps them, and
 * every algorithm is written for the cube held that way.
 */

export type CubeStageWords = {
  title: string;
  /** What the step is for, in a sentence or two. */
  aim: string;
  /** How it is done, for the guide's longer telling. */
  how: string;
};

/** Each stage's words in the reader's language (`learn.cube.*`). The turns inside them (R U R' U') are the same in every language. */
export function cubeStageWords(say: Say): Record<SolveStage, CubeStageWords> {
  return {
    hold: { title: say("learn.cube.holdTitle"), aim: say("learn.cube.holdAim"), how: say("learn.cube.holdHow") },
    whiteCross: { title: say("learn.cube.crossTitle"), aim: say("learn.cube.crossAim"), how: say("learn.cube.crossHow") },
    whiteCorners: { title: say("learn.cube.cornersTitle"), aim: say("learn.cube.cornersAim"), how: say("learn.cube.cornersHow") },
    whiteLayer: { title: say("learn.cube.layerTitle"), aim: say("learn.cube.layerAim"), how: say("learn.cube.layerHow") },
    middleLayer: { title: say("learn.cube.middleTitle"), aim: say("learn.cube.middleAim"), how: say("learn.cube.middleHow") },
    yellowCross: { title: say("learn.cube.yCrossTitle"), aim: say("learn.cube.yCrossAim"), how: say("learn.cube.yCrossHow") },
    yellowFace: { title: say("learn.cube.yFaceTitle"), aim: say("learn.cube.yFaceAim"), how: say("learn.cube.yFaceHow") },
    yellowCorners: { title: say("learn.cube.yCornersTitle"), aim: say("learn.cube.yCornersAim"), how: say("learn.cube.yCornersHow") },
    yellowEdges: { title: say("learn.cube.yEdgesTitle"), aim: say("learn.cube.yEdgesAim"), how: say("learn.cube.yEdgesHow") },
  };
}

/** The method's algorithms by the names people give them. */
export function cubeAlgorithmNames(say: Say): Record<SolveAlgorithm, string> {
  return {
    cornerIn: say("learn.cube.algCornerIn"),
    edgeRight: say("learn.cube.algEdgeRight"),
    edgeLeft: say("learn.cube.algEdgeLeft"),
    yellowCross: say("learn.cube.algYellowCross"),
    sune: say("learn.cube.algSune"),
    cornerCycle: say("learn.cube.algCornerCycle"),
    edgeCycle: say("learn.cube.algEdgeCycle"),
  };
}

/** The stages in the order they are done, for each size the method is written for. */
export const CUBE_STAGES_BY_SIZE: Record<2 | 3, readonly SolveStage[]> = {
  2: ["hold", "whiteLayer", "yellowFace", "yellowCorners"],
  3: ["hold", "whiteCross", "whiteCorners", "middleLayer", "yellowCross", "yellowFace", "yellowCorners", "yellowEdges"],
};

/** The guide's own words (`/learn/cube`), in the reader's language. */
export function cubeGuideCopy(say: Say) {
  return {
    title: say("learn.cubePageTitle"),
    kanji: "解法",
    lead: say("learn.cube.guideLead"),
    notationHeading: say("learn.cube.notationHeading"),
    notation: [say("learn.cube.notationA"), say("learn.cube.notationB"), say("learn.cube.notationC")],
    sizeLabel: say("learn.cube.sizeLabel"),
    sizes: { 3: "3×3", 2: "2×2" } as Record<2 | 3, string>,
    twoByTwo: say("learn.cube.twoByTwo"),
    practise: say("learn.cube.practise"),
    practising: say("learn.cube.practising"),
    lineUp: say("learn.cube.lineUp"),
    showTurns: say("learn.cube.showTurns"),
    turnFor: say("learn.cube.turnFor"),
    another: say("learn.cube.another"),
    again: say("learn.cube.again"),
    done: say("learn.cube.done"),
    playHeading: say("learn.cube.playHeading"),
    play: say("learn.cube.play"),
  };
}
