import { describe, expect, it } from "vitest";
import { pictureSources, thumbnailSource } from "./picture-sources.js";

const OWN = "http://192.168.1.2:5173/pictures/games/minecraft.webp";
const ELSEWHERE = "https://upload.wikimedia.org/wikipedia/commons/a/ab/Cat.jpg";

describe("picture sources", () => {
  it("offers the app's own pictures in both sizes, the small one first", () => {
    expect(pictureSources(OWN, "26rem")).toEqual({
      src: "http://192.168.1.2:5173/pictures/games/minecraft.1280.webp",
      srcSet:
        "http://192.168.1.2:5173/pictures/games/minecraft.1280.webp 1280w, http://192.168.1.2:5173/pictures/games/minecraft.webp 3840w",
      sizes: "26rem",
    });
  });

  it("leaves pictures from elsewhere as they are", () => {
    expect(pictureSources(ELSEWHERE, "26rem")).toEqual({ src: ELSEWHERE });
    expect(thumbnailSource(ELSEWHERE)).toBe(ELSEWHERE);
  });

  it("uses the small copy for thumbnails", () => {
    expect(thumbnailSource(OWN)).toBe("http://192.168.1.2:5173/pictures/games/minecraft.1280.webp");
  });
});
