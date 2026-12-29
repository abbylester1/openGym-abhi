package com.abbylester.gymos;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class AccentThemeTest {
    @Test
    public void presetKeysMapToThemselves() {
        for (int i = 0; i < AccentTheme.NAMES.length; i++) assertEquals(i, AccentTheme.presetFor(AccentTheme.NAMES[i]));
    }

    @Test
    public void ownColourTakesTheClosestPreset() {
        assertEquals(2, AccentTheme.presetFor("#1090ff"));   // a bright blue: sky
        assertEquals(1, AccentTheme.presetFor("#22cc55"));   // a green: lime
        assertEquals(0, AccentTheme.presetFor("#2060E0"));   // a deep blue: the brand's cobalt
        assertEquals(8, AccentTheme.presetFor("#FFE000"));   // a yellow: gold, case does not matter
    }

    @Test
    public void theBrandCobaltComesFirst() {
        assertEquals("brand", AccentTheme.NAMES[0]);
        assertEquals(0x1d63ed, AccentTheme.COLORS[0]);
        assertEquals("lime", AccentTheme.NAMES[1]);
    }

    @Test
    public void widgetDarkensALightAccentOnWhiteOnly() {
        int light = 0xFF30D158, white = 0xFFFFFFFF, card = 0xFF1C1C1E;
        int onWhite = GymOSWidgetProvider.readableOn(light, white);
        assertTrue(GymOSWidgetProvider.contrast(onWhite, white) >= 3.0);
        assertEquals(light, GymOSWidgetProvider.readableOn(light, card));
        assertEquals(0xFF0A84FF, GymOSWidgetProvider.readableOn(0xFF0A84FF, white));   // blue already reads
    }

    @Test
    public void anythingElseIsNoAccent() {
        assertEquals(-1, AccentTheme.presetFor(null));
        assertEquals(-1, AccentTheme.presetFor("#abc"));
        assertEquals(-1, AccentTheme.presetFor("url(x)"));
    }
}
