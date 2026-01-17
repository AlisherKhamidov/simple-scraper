import * as cheerio from "cheerio";

export function parse(html) {
  const $ = cheerio.load(html);

  return {
    title: $("title").text() || null,
    description: $('meta[name="description"]').attr("content") || null
  };
}