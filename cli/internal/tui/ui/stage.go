package ui

import (
	"strings"
	"time"

	"charm.land/lipgloss/v2"
)

// dokky's pixel letters, # lit; every two pixel rows make one terminal row of half blocks
var (
	bigMark = [][]string{
		{"......##", "......##", ".#######", "########", "##....##", "##....##", "########", ".#######", "........", "........"},
		{"........", "........", ".######.", "########", "##....##", "##....##", "########", ".######.", "........", "........"},
		{"##.....", "##.....", "##...##", "##..##.", "#####..", "##.##..", "##..##.", "##...##", ".......", "......."},
		{"##.....", "##.....", "##...##", "##..##.", "#####..", "##.##..", "##..##.", "##...##", ".......", "......."},
		{"........", "........", "##....##", "##....##", "##....##", "##....##", "########", ".#######", "......##", ".######."},
	}
	smallMark = [][]string{
		{"...#", ".###", "#..#", "#..#", ".###", "...."},
		{"....", ".##.", "#..#", "#..#", ".##.", "...."},
		{"#...", "#.#.", "##..", "#.#.", "#..#", "...."},
		{"#...", "#.#.", "##..", "#.#.", "#..#", "...."},
		{"....", "#..#", "#..#", "#..#", "###.", "##.."},
	}
	half = [2][2]string{{" ", "▄"}, {"▀", "█"}}
)

func pixels(letters [][]string, gap int) []string {
	lit := func(row string, x int) int {
		if row[x] == '#' {
			return 1
		}
		return 0
	}
	var rows []string
	for y := 0; y+1 < len(letters[0]); y += 2 {
		var b strings.Builder
		for i, l := range letters {
			if i > 0 {
				b.WriteString(strings.Repeat(" ", gap))
			}
			for x := range len(l[y]) {
				b.WriteString(half[lit(l[y], x)][lit(l[y+1], x)])
			}
		}
		rows = append(rows, Paint(b.String(), P().Text, nil, false))
	}
	return rows
}

type mark struct {
	rows []string
	gap  int
}

// biggest first
func wordmarks() []mark {
	word := mark{[]string{Paint("dokky", P().Text, nil, true)}, 1}
	if G.ASCII {
		return []mark{word}
	}
	return []mark{{pixels(bigMark, 2), 2}, {pixels(smallMark, 1), 1}, word}
}

// Band is the animated backdrop behind a stage
type Band interface {
	Size() (w, rows int)
	Step()
	Lines() []string
}

// Stage is the splash every full screen shares: the band over the whole screen, and the wordmark and one card
// centred together. New makes the band for a size; nil, or a screen too small, leaves the band out
type Stage struct {
	New  func(w, rows int) Band
	band Band
	last time.Time // when the band last stepped
}

// the band moves at 10 frames a second whatever the redraw rate
const bandFrame = 100 * time.Millisecond

// CardWidth is how wide the stage's card is on a screen w wide
func CardWidth(w int) int { return min(64, w-4) }

// advance steps the band for the time passed since the last draw, a few frames at most
func (s *Stage) advance(now time.Time) {
	if s.band == nil || Reduced() {
		return
	}
	if s.last.IsZero() || now.Before(s.last) {
		s.last = now
		return
	}
	n := int(now.Sub(s.last) / bandFrame)
	for range min(n, 3) {
		s.band.Step()
	}
	if n > 3 {
		s.last = now
	} else {
		s.last = s.last.Add(time.Duration(n) * bandFrame)
	}
}

// Moving says whether the band animates, so the app keeps ticking
func (s *Stage) Moving() bool { return s != nil && s.band != nil && !Reduced() }

// Layer centres the card, built for at most maxH rows, under the biggest wordmark that fits, on the band
func (s *Stage) Layer(w, h int, now time.Time, card func(maxH int) *Window) *lipgloss.Layer {
	if s == nil {
		s = &Stage{}
	}
	restore := Flat()
	win := card(h - 2)
	cl := win.Layer()
	restore()
	var mk mark
	for _, m := range wordmarks() {
		if Width(m.rows[0]) <= w-4 && len(m.rows)+m.gap+win.H <= h-2 {
			mk = m
			break
		}
	}
	top := len(mk.rows) + mk.gap
	y := max(1, (h-top-win.H)/2)
	b := NewBox()
	if s.New != nil && w >= 40 && h >= 16 {
		if bw, bh := s.bandSize(); bw != w || bh != h {
			s.band = s.New(w, h)
		}
		s.advance(now)
		// under the card's fill, which sits at -1
		b.Add(0, 0, lipgloss.NewLayer(strings.Join(s.band.Lines(), "\n")).Z(-2))
	} else {
		s.band = nil
	}
	if mk.rows != nil {
		b.Lines((w-Width(mk.rows[0]))/2, y, mk.rows)
	}
	b.Add((w-win.W)/2, y+top, cl)
	return b.Layer()
}

func (s *Stage) bandSize() (int, int) {
	if s.band == nil {
		return 0, 0
	}
	return s.band.Size()
}
