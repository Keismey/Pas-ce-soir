package com.keismey.pascesoir;

import android.os.Bundle;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

// Plein écran : barre d'état et boutons de navigation cachés.
// Un glissement depuis le bord les affiche quelques secondes, puis ils se recachent.
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // La mise en page a une taille fixe (390 × 844, mise à l'échelle) : une grande police réglée dans Android
        // ferait déborder les textes des cartes et des boutons.
        getBridge().getWebView().getSettings().setTextZoom(100);
        pleinEcran();
    }

    @Override
    public void onResume() {
        super.onResume();
        pleinEcran();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) pleinEcran();
    }

    private void pleinEcran() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }
}
