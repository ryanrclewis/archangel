import React from "react";
import { ArrowUpRightIcon } from "./InterfaceIcons";
import { MermaidDiagramRenderer } from "./MermaidDiagramRenderer";

function normalizeHeadingAnchor(headingText: string): string {
  return headingText
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function renderInlineMarkup(text: string, keyPrefix = "inline"): React.ReactNode[] {
  const renderedNodes: React.ReactNode[] = [];
  let remainingText = text;
  let tokenCounter = 0;

  const inlineTokenPattern =
    /(<br\s*\/?>)|(`[^`]+`)|(\[([^\]]+)\]\(([^)]+)\))|(\*\*([^*]+(?:\*(?!\*)[^*]*)*)\*\*)|(\*([^*]+)\*)/;

  while (remainingText.length > 0) {
    const tokenMatch = inlineTokenPattern.exec(remainingText);
    if (!tokenMatch) {
      renderedNodes.push(remainingText);
      break;
    }

    if (tokenMatch.index > 0) {
      renderedNodes.push(remainingText.slice(0, tokenMatch.index));
    }

    const elementKey = `${keyPrefix}-${tokenCounter++}`;

    if (tokenMatch[1]) {
      renderedNodes.push(<br key={elementKey} />);
    } else if (tokenMatch[2]) {
      renderedNodes.push(<code key={elementKey}>{tokenMatch[2].slice(1, -1)}</code>);
    } else if (tokenMatch[3]) {
      const linkLabel = tokenMatch[4];
      const destinationUrl = tokenMatch[5];
      const isExternalUrl = /^https?:\/\//i.test(destinationUrl);
      renderedNodes.push(
        <a
          key={elementKey}
          href={destinationUrl}
          target={isExternalUrl ? "_blank" : undefined}
          rel={isExternalUrl ? "noopener noreferrer" : undefined}
        >
          {renderInlineMarkup(linkLabel, `${elementKey}-anchor`)}
          {isExternalUrl && (
            <>
              {" "}
              <ArrowUpRightIcon size="0.85em" className="inline-icon" />
              <span className="visually-hidden"> (opens in a new browser tab)</span>
            </>
          )}
        </a>,
      );
    } else if (tokenMatch[6]) {
      renderedNodes.push(
        <strong key={elementKey}>
          {renderInlineMarkup(tokenMatch[7], `${elementKey}-strong`)}
        </strong>,
      );
    } else if (tokenMatch[8]) {
      renderedNodes.push(
        <em key={elementKey}>
          {renderInlineMarkup(tokenMatch[9], `${elementKey}-emphasis`)}
        </em>,
      );
    }

    remainingText = remainingText.slice(tokenMatch.index + tokenMatch[0].length);
  }

  return renderedNodes;
}

function splitMarkdownTableRow(rowLine: string): string[] {
  let trimmedLine = rowLine.trim();
  if (trimmedLine.startsWith("|")) trimmedLine = trimmedLine.slice(1);
  if (trimmedLine.endsWith("|") && !trimmedLine.endsWith("\\|")) {
    trimmedLine = trimmedLine.slice(0, -1);
  }
  const parsedCells: string[] = [];
  let currentCell = "";
  for (let charIndex = 0; charIndex < trimmedLine.length; charIndex += 1) {
    if (trimmedLine[charIndex] === "\\" && trimmedLine[charIndex + 1] === "|") {
      currentCell += "|";
      charIndex += 1;
    } else if (trimmedLine[charIndex] === "|") {
      parsedCells.push(currentCell.trim());
      currentCell = "";
    } else {
      currentCell += trimmedLine[charIndex];
    }
  }
  parsedCells.push(currentCell.trim());
  return parsedCells;
}

function isMarkdownTableSeparator(line: string): boolean {
  const trimmedLine = line.trim();
  if (!trimmedLine.includes("|")) return false;
  const cells = splitMarkdownTableRow(trimmedLine);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function parseListLine(
  line: string,
): { indentation: number; isOrdered: boolean; content: string } | null {
  const unorderedMatch = /^(\s*)[-*+]\s+(.*)$/.exec(line);
  if (unorderedMatch) {
    return {
      indentation: unorderedMatch[1].length,
      isOrdered: false,
      content: unorderedMatch[2],
    };
  }
  const orderedMatch = /^(\s*)\d+\.\s+(.*)$/.exec(line);
  if (orderedMatch) {
    return {
      indentation: orderedMatch[1].length,
      isOrdered: true,
      content: orderedMatch[2],
    };
  }
  return null;
}

function parseMarkdownList(
  lines: string[],
  startIndex: number,
  keyPrefix: string,
): { listNode: React.ReactNode; nextLineIndex: number } {
  const initialItem = parseListLine(lines[startIndex]);
  if (!initialItem) {
    return { listNode: null, nextLineIndex: startIndex + 1 };
  }

  const baseIndentation = initialItem.indentation;
  const isOrdered = initialItem.isOrdered;
  const listItems: React.ReactNode[] = [];
  let lineIndex = startIndex;

  while (lineIndex < lines.length) {
    const currentItem = parseListLine(lines[lineIndex]);
    if (!currentItem || currentItem.indentation < baseIndentation) break;
    if (currentItem.indentation > baseIndentation) {
      lineIndex += 1;
      continue;
    }
    if (currentItem.isOrdered !== isOrdered) break;

    const itemLines: string[] = [currentItem.content];
    const nestedLists: React.ReactNode[] = [];
    lineIndex += 1;

    while (lineIndex < lines.length) {
      if (!lines[lineIndex].trim()) {
        const followingLine = lines[lineIndex + 1];
        const parsedFollowing = followingLine ? parseListLine(followingLine) : null;
        if (parsedFollowing && parsedFollowing.indentation > baseIndentation) {
          lineIndex += 1;
          continue;
        }
        break;
      }

      const candidateSubitem = parseListLine(lines[lineIndex]);
      if (candidateSubitem) {
        if (candidateSubitem.indentation > baseIndentation) {
          const parsedSublist = parseMarkdownList(
            lines,
            lineIndex,
            `${keyPrefix}-nested-${listItems.length}-${nestedLists.length}`,
          );
          nestedLists.push(parsedSublist.listNode);
          lineIndex = parsedSublist.nextLineIndex;
          continue;
        }
        break;
      }

      if (/^\s{2,}/.test(lines[lineIndex])) {
        itemLines.push(lines[lineIndex].trim());
        lineIndex += 1;
        continue;
      }

      break;
    }

    const itemKey = `${keyPrefix}-item-${listItems.length}`;
    listItems.push(
      <li key={itemKey}>
        {renderInlineMarkup(itemLines.join(" "), itemKey)}
        {nestedLists}
      </li>,
    );

    let lookaheadIndex = lineIndex;
    while (lookaheadIndex < lines.length && !lines[lookaheadIndex].trim()) {
      lookaheadIndex += 1;
    }
    if (lookaheadIndex > lineIndex && lookaheadIndex < lines.length) {
      const nextSibling = parseListLine(lines[lookaheadIndex]);
      if (
        nextSibling &&
        nextSibling.indentation === baseIndentation &&
        nextSibling.isOrdered === isOrdered
      ) {
        lineIndex = lookaheadIndex;
      }
    }
  }

  const ListElement = isOrdered ? "ol" : "ul";
  return {
    listNode: (
      <ListElement key={keyPrefix} className="case-study-list">
        {listItems}
      </ListElement>
    ),
    nextLineIndex: lineIndex,
  };
}

function renderMarkdownBlocks(markdownText: string, keyPrefix = "block"): React.ReactNode[] {
  const lines = markdownText.replace(/\r\n/g, "\n").split("\n");
  const renderedBlocks: React.ReactNode[] = [];
  let lineIndex = 0;

  while (lineIndex < lines.length) {
    const currentLine = lines[lineIndex];
    const trimmedLine = currentLine.trim();

    if (!trimmedLine) {
      lineIndex += 1;
      continue;
    }

    const blockKey = `${keyPrefix}-${renderedBlocks.length}`;

    if (/^````carousel\s*$/i.test(trimmedLine)) {
      const slideLineGroups: string[][] = [[]];
      lineIndex += 1;
      while (lineIndex < lines.length && !/^````\s*$/.test(lines[lineIndex].trim())) {
        if (/^<!--\s*slide\s*-->$/i.test(lines[lineIndex].trim())) {
          slideLineGroups.push([]);
        } else {
          slideLineGroups[slideLineGroups.length - 1].push(lines[lineIndex]);
        }
        lineIndex += 1;
      }
      if (lineIndex < lines.length) lineIndex += 1;
      const populatedSlides = slideLineGroups
        .map((group) => group.join("\n").trim())
        .filter(Boolean);
      if (populatedSlides.length > 0) {
        renderedBlocks.push(
          <div key={blockKey} className="case-study-gallery">
            {populatedSlides.map((slideMarkdown, slideIndex) => (
              <div key={`${blockKey}-slide-${slideIndex}`} className="case-study-gallery-item">
                {renderMarkdownBlocks(slideMarkdown, `${blockKey}-slide-${slideIndex}`)}
              </div>
            ))}
          </div>,
        );
      }
      continue;
    }

    const codeFenceMatch = /^```(\w*)\s*$/.exec(trimmedLine);
    if (codeFenceMatch) {
      const languageIdentifier = codeFenceMatch[1].toLowerCase();
      const codeLines: string[] = [];
      lineIndex += 1;
      while (lineIndex < lines.length && !/^```\s*$/.test(lines[lineIndex].trim())) {
        codeLines.push(lines[lineIndex]);
        lineIndex += 1;
      }
      if (lineIndex < lines.length) lineIndex += 1;
      const sourceText = codeLines.join("\n");
      if (languageIdentifier === "mermaid") {
        renderedBlocks.push(
          <MermaidDiagramRenderer key={blockKey} diagramSource={sourceText} />,
        );
      } else {
        renderedBlocks.push(
          <pre
            key={blockKey}
            className="case-study-code"
            data-lang={languageIdentifier || undefined}
          >
            <code>{sourceText}</code>
          </pre>,
        );
      }
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmedLine)) {
      renderedBlocks.push(<hr key={blockKey} className="case-study-divider" />);
      lineIndex += 1;
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmedLine);
    if (headingMatch) {
      const headingLevel = headingMatch[1].length;
      const headingContent = headingMatch[2].trim();
      const headingAnchor = normalizeHeadingAnchor(headingContent);
      if (headingLevel === 1) {
        renderedBlocks.push(
          <p key={blockKey} className="case-study-subtitle">
            {renderInlineMarkup(headingContent, blockKey)}
          </p>,
        );
      } else if (headingLevel === 2) {
        renderedBlocks.push(
          <h2 key={blockKey} id={headingAnchor} className="case-study-h2">
            {renderInlineMarkup(headingContent, blockKey)}
          </h2>,
        );
      } else if (headingLevel === 3) {
        renderedBlocks.push(
          <h3 key={blockKey} id={headingAnchor} className="case-study-h3">
            {renderInlineMarkup(headingContent, blockKey)}
          </h3>,
        );
      } else {
        renderedBlocks.push(
          <h4 key={blockKey} id={headingAnchor} className="case-study-h4">
            {renderInlineMarkup(headingContent, blockKey)}
          </h4>,
        );
      }
      lineIndex += 1;
      continue;
    }

    const standaloneImageMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(trimmedLine);
    if (standaloneImageMatch) {
      const captionText = standaloneImageMatch[1];
      const imageSourceUrl = standaloneImageMatch[2];
      renderedBlocks.push(
        <figure key={blockKey} className="case-study-figure">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageSourceUrl} alt={captionText} loading="lazy" decoding="async" />
          {captionText && <figcaption>{captionText}</figcaption>}
        </figure>,
      );
      lineIndex += 1;
      continue;
    }

    if (/^>\s?/.test(trimmedLine)) {
      const quotedLines: string[] = [];
      while (lineIndex < lines.length && /^>\s?/.test(lines[lineIndex].trim())) {
        quotedLines.push(lines[lineIndex].trimStart().replace(/^>\s?/, ""));
        lineIndex += 1;
      }

      const alertDirectiveMatch = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]$/i.exec(
        quotedLines[0]?.trim() ?? "",
      );
      if (alertDirectiveMatch) {
        const noticeKind = alertDirectiveMatch[1].toLowerCase();
        const noticeMarkdown = quotedLines.slice(1).join("\n");
        renderedBlocks.push(
          <aside
            key={blockKey}
            className={`case-study-notice case-study-notice--${noticeKind}`}
          >
            <p className="case-study-notice-label">
              {alertDirectiveMatch[1].charAt(0).toUpperCase() +
                alertDirectiveMatch[1].slice(1).toLowerCase()}
            </p>
            <div className="case-study-notice-body">
              {renderMarkdownBlocks(noticeMarkdown, `${blockKey}-notice`)}
            </div>
          </aside>,
        );
      } else {
        const blockquoteMarkdown = quotedLines.join("\n");
        renderedBlocks.push(
          <blockquote key={blockKey} className="case-study-blockquote">
            {renderMarkdownBlocks(blockquoteMarkdown, `${blockKey}-blockquote`)}
          </blockquote>,
        );
      }
      continue;
    }

    if (
      trimmedLine.includes("|") &&
      lineIndex + 1 < lines.length &&
      isMarkdownTableSeparator(lines[lineIndex + 1])
    ) {
      const columnHeaders = splitMarkdownTableRow(lines[lineIndex]);
      lineIndex += 2;
      const bodyRows: string[][] = [];
      while (lineIndex < lines.length && lines[lineIndex].trim().includes("|")) {
        bodyRows.push(splitMarkdownTableRow(lines[lineIndex]));
        lineIndex += 1;
      }
      renderedBlocks.push(
        <div key={blockKey} className="case-study-table-container">
          <table className="case-study-table">
            <thead>
              <tr>
                {columnHeaders.map((headerText, columnIndex) => (
                  <th key={`${blockKey}-header-${columnIndex}`} scope="col">
                    {renderInlineMarkup(headerText, `${blockKey}-header-${columnIndex}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((rowCells, rowIndex) => (
                <tr key={`${blockKey}-row-${rowIndex}`}>
                  {columnHeaders.map((_, columnIndex) => (
                    <td key={`${blockKey}-cell-${rowIndex}-${columnIndex}`}>
                      {renderInlineMarkup(
                        rowCells[columnIndex] ?? "",
                        `${blockKey}-cell-${rowIndex}-${columnIndex}`,
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (parseListLine(currentLine)) {
      const parsedList = parseMarkdownList(lines, lineIndex, blockKey);
      if (parsedList.listNode) renderedBlocks.push(parsedList.listNode);
      lineIndex = parsedList.nextLineIndex;
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      lineIndex < lines.length &&
      lines[lineIndex].trim() &&
      !/^```/.test(lines[lineIndex].trim()) &&
      !/^(#{1,4})\s+/.test(lines[lineIndex].trim()) &&
      !/^>\s?/.test(lines[lineIndex].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[lineIndex].trim()) &&
      !/^!\[([^\]]*)\]\(([^)]+)\)$/.test(lines[lineIndex].trim()) &&
      !parseListLine(lines[lineIndex]) &&
      !(
        lines[lineIndex].trim().includes("|") &&
        lineIndex + 1 < lines.length &&
        isMarkdownTableSeparator(lines[lineIndex + 1])
      )
    ) {
      paragraphLines.push(lines[lineIndex]);
      lineIndex += 1;
    }

    const paragraphNodes: React.ReactNode[] = [];
    paragraphLines.forEach((paragraphLine, paragraphLineIndex) => {
      const hasTrailingLineBreak = /\s{2}$/.test(paragraphLine);
      paragraphNodes.push(
        ...renderInlineMarkup(
          paragraphLine.trim(),
          `${blockKey}-line-${paragraphLineIndex}`,
        ),
      );
      if (paragraphLineIndex < paragraphLines.length - 1) {
        paragraphNodes.push(
          hasTrailingLineBreak ? (
            <br key={`${blockKey}-break-${paragraphLineIndex}`} />
          ) : (
            " "
          ),
        );
      }
    });

    renderedBlocks.push(
      <p key={blockKey} className="case-study-paragraph">
        {paragraphNodes}
      </p>,
    );
  }

  return renderedBlocks;
}

type CaseStudyMarkdownRendererProperties = {
  markdown: string;
};

export function CaseStudyMarkdownRenderer({
  markdown,
}: CaseStudyMarkdownRendererProperties) {
  return <div className="case-study-body">{renderMarkdownBlocks(markdown, "case-study")}</div>;
}
