package ui

import (
	"strings"
	"testing"
	"time"

	"github.com/stretchr/testify/require"
)

type fakeBand struct{ w, rows, steps int }

func (b *fakeBand) Size() (int, int) { return b.w, b.rows }
func (b *fakeBand) Step()            { b.steps++ }
func (b *fakeBand) Lines() []string {
	out := make([]string, b.rows)
	for i := range out {
		out[i] = strings.Repeat("~", b.w)
	}
	return out
}

func TestStageCentresTheMarkAndCardOnTheBand(t *testing.T) {
	var made *fakeBand
	s := &Stage{New: func(w, rows int) Band {
		made = &fakeBand{w: w, rows: rows}
		return made
	}}
	card := func(int) *Window { w := &Window{W: 52, Title: "Unlock dokky"}; w.Fit(3, 99); return w }
	out, _, _ := Compose(100, 30, Pass{Layer: s.Layer(100, 30, time.Now(), card)})
	lines := strings.Split(out, "\n")
	require.NotNil(t, made)
	require.Equal(t, 30, made.rows, "the band fills the screen")
	require.Contains(t, lines[0], "~")
	require.Contains(t, lines[29], "~")
	require.Contains(t, lines[9], "█", "the big wordmark sits above the card")
	require.Contains(t, lines[15], "Unlock dokky", "and the two are centred together")

	small, _, _ := Compose(60, 16, Pass{Layer: s.Layer(60, 16, time.Now(), card)})
	require.Contains(t, small, "▄▄█", "a short screen gets the small wordmark")

	tiny, _, _ := Compose(60, 10, Pass{Layer: s.Layer(60, 10, time.Now(), card)})
	require.NotContains(t, tiny, "█", "and a tiny one none at all")
}
