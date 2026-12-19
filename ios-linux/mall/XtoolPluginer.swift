import Capacitor
import AppPlugin
import InAppReviewPlugin
import LocalNotificationsPlugin
import PushNotificationsPlugin
import CapacitorUpdaterPlugin
import NativePurchasesPlugin

// xtool länkar med lld och -dead_strip, som tar bort pluginklasserna: Capacitor hittar dem bara via namn
// (capacitor.config.json → packageClassList), så inget i koden pekar på dem. Den här listan håller dem kvar;
// AppDelegate rör den vid start (forbered.sh lägger in raden).
enum XtoolPluginer {
    static let klasser: [AnyClass] = [
        AppPlugin.self,          // @capacitor/app: djuplänken pixelskolan:// (1.3.1)
        InAppReviewPlugin.self,
        LocalNotificationsPlugin.self,
        PushNotificationsPlugin.self,   // @capacitor/push-notifications: servernotiser (1.5)
        CapacitorUpdaterPlugin.self,
        NativePurchasesPlugin.self,
        GameCenterPlugin.self,   // eget, i appens modul (mall/GameCenterPlugin.swift)
    ]
}
