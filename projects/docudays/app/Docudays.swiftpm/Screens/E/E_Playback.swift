import SwiftUI
#if os(iOS)
import MediaPlayer
#endif

// MARK: - Спільні дії (екран і медіаконтроли екрана блокування)

/// Пауза / продовження (укриття, перерва). «Продовжити» просто знімає паузу: звукоопис грає далі з того місця, де зупинили,
/// фільм не слухаємо. Знайти місце в залі — «Синхронізувати знову». Без навушників недоступне (В-7).
@MainActor
private func E_setPaused(_ store: AppStore, _ paused: Bool) {
    guard let h = store.hall, h.phase == .playing else { return }
    if paused {
        // Без звуку ставити на паузу нічого: звук і так заглушено, єдина дія — «Увімкнути звук».
        if !h.isPaused && !h.needsUnmute { store.pause(); announce("На паузі") }
    } else {
        if h.needsUnmute { store.unmute(); return }   // «Продовжити» з екрана блокування / кнопки навушника = «Увімкнути звук»
        guard store.headphones, h.isPaused else { return }
        store.resume()   // без синхронізації: з того місця, де зупинили
    }
}

/// Кнопка навушника / пульт: пауза ↔ продовжити; без звуку — «Увімкнути звук».
@MainActor
private func E_togglePaused(_ store: AppStore) {
    guard let h = store.hall else { return }
    if h.needsUnmute { E_setPaused(store, false) } else { E_setPaused(store, !h.isPaused) }
}

/// Нижній блок кнопок: прикріплений до низу, прокручується лише якщо не вміщається (великий Dynamic Type).
struct E_BottomActions<Content: View>: View {
    @ViewBuilder let content: () -> Content
    var body: some View {
        ScrollView {
            VStack(spacing: 12) { content() }
        }
        .defaultScrollAnchor(.bottom)
        .scrollBounceBehavior(.basedOnSize)
    }
}

/// Перегляд: велика кругла кнопка Пауза / Продовжити посередині, решта дій (синхронізувати знову, завершити) — стовпчиком унизу.
/// Усе в ScrollView з мінімальною висотою екрана: при великому шрифті нижні кнопки прокручуються, а посередині лишається головна.
struct E_PlaybackLayout<Center: View, Bottom: View>: View {
    @ViewBuilder let center: () -> Center
    @ViewBuilder let bottom: () -> Bottom
    var body: some View {
        GeometryReader { geo in
            ScrollView {
                VStack(spacing: 12) {
                    Spacer(minLength: 8)
                    Spacer(minLength: 8)
                    bottom()
                }
                .frame(minHeight: geo.size.height)
            }
            .defaultScrollAnchor(.bottom)
            .scrollBounceBehavior(.basedOnSize)
        }
    }
}

/// Головна кнопка перегляду: коло з іконкою pause / play. Для VoiceOver — звичайна кнопка з текстовим лейблом (іконка декоративна).
private struct E_MainButton: View {
    let label: String
    let icon: String
    var disabled = false
    var disabledHint: String? = nil
    var caption: String? = nil   // видимий підпис під колом («Увімкнути звук»); для VoiceOver прихований — лейбл кнопки вже є
    let action: () -> Void
    var body: some View {
        Button(action: { if !disabled { action() } }) {
            Image(systemName: icon)
                .font(.system(size: 44, weight: .semibold))
                .foregroundStyle(disabled ? DD.label2 : Color.black)
                .frame(width: 120, height: 120)
                .background(disabled ? Color.clear : DD.blue, in: Circle())
                .overlay(Circle().stroke(disabled ? DD.label2 : .clear, lineWidth: 1))
                .padding(10)
                .overlay(Circle().stroke(disabled ? .clear : DD.blue.opacity(0.4), lineWidth: 3))   // зовнішнє кільце: кнопка читається як головна
                .overlay(alignment: .bottom) {
                    if let caption {
                        Text(caption)
                            .font(.system(size: 19, weight: .semibold)).foregroundStyle(DD.label)
                            .fixedSize()
                            .offset(y: 32)
                            .accessibilityHidden(true)
                    }
                }
        }
        .buttonStyle(.plain)
        .frame(maxWidth: .infinity)
        .accessibilityLabel(disabled ? [label, disabledHint].compactMap { $0 }.joined(separator: ". ") : label)
        .accessibilityAddTraits(disabled ? [] : .isButton)
        .accessibilityRemoveTraits(disabled ? .isButton : [])
        .accessibilityValue(disabled ? "неактивна" : "")
    }
}

/// Кругла кнопка 64 pt ліворуч / праворуч від паузи: попередній / наступний фільм добірки з видимим підписом під нею.
/// Неактивна (приглушена, не клікабельна) на краю добірки і в усіх станах без звуку.
private struct E_FilmSwitchButton: View {
    let icon: String
    let caption: String
    let label: String
    let disabledLabel: String
    let enabled: Bool
    let action: () -> Void
    var body: some View {
        Button(action: { if enabled { action() } }) {
            Image(systemName: icon)
                .font(.system(size: 26, weight: .semibold))
                .foregroundStyle(enabled ? DD.lightBlue : DD.label2.opacity(0.7))
                .frame(width: 64, height: 64)
                .background(enabled ? DD.tintedBlue : Color.clear, in: Circle())
                .overlay(Circle().stroke(enabled ? DD.blue.opacity(0.55) : DD.label2.opacity(0.4), lineWidth: 1))
                .overlay(alignment: .bottom) {
                    Text(caption)
                        .font(.system(size: 14)).foregroundStyle(enabled ? DD.label2 : DD.label2.opacity(0.7))
                        .fixedSize()
                        .offset(y: 26)
                        .accessibilityHidden(true)
                }
        }
        .buttonStyle(.plain)
        .accessibilityLabel(enabled ? label : disabledLabel)
        .accessibilityAddTraits(enabled ? .isButton : [])
        .accessibilityRemoveTraits(enabled ? [] : .isButton)
        .accessibilityValue(enabled ? "" : "неактивна")
    }
}

/// «Синхронізувати знову»: у станах без звуку — приглушена, не клікабельна, але лишається у фокусі VoiceOver з поясненням.
private struct E_SideButton: View {
    let label: String
    let icon: String
    var disabled = false
    var disabledHint: String? = nil
    let action: () -> Void
    var body: some View {
        Button(action: { if !disabled { action() } }) {
            Label(label, systemImage: icon)
                .font(.body.weight(.semibold))
                .foregroundStyle(disabled ? DD.label2 : DD.lightBlue)
                .frame(maxWidth: .infinity, minHeight: 46)
                .background(disabled ? Color.clear : DD.tintedBlue, in: RoundedRectangle(cornerRadius: 14))
                .overlay(RoundedRectangle(cornerRadius: 14).stroke(disabled ? DD.label2.opacity(0.6) : DD.blue.opacity(0.55), lineWidth: 1))
        }
        .buttonStyle(.plain)
        .accessibilityLabel(disabled ? [label, disabledHint].compactMap { $0 }.joined(separator: ". ") : label)
        .accessibilityAddTraits(disabled ? [] : .isButton)
        .accessibilityRemoveTraits(disabled ? .isButton : [])
        .accessibilityValue(disabled ? "неактивна" : "")
    }
}

private enum E_Focus: Hashable { case resync, end, next, main, mute }

// MARK: - US-10 / US-11 / US-13 · Перегляд

struct PlaybackView: View {
    @EnvironmentObject var store: AppStore
    @State private var confirmEnd = false
    @State private var showList = false
    @AccessibilityFocusState private var focus: E_Focus?

    var body: some View {
        Group {
            if let h = store.hall { screen(h) } else { Color.black }
        }
        .onAppear {
            // Повну підказку — лише першого разу: далі вона перебивала б перші секунди звукопису (текст лишається на екрані).
            if !store.playingHintHeard { announce(E_playingHint); store.playingHintHeard = true }
        }
        .modifier(E_NowPlayingModifier())
        // US-10: навушники від'єднано — паузу й вібрацію робить ядро. Голосом не оголошуємо: VoiceOver зараз у динаміку.
        // US-13: фільм завершено — кажемо, що далі і що наступний увімкнеться сам, ставимо фокус на «Наступний фільм» (сигнал грає ядро)
        .onChange(of: store.hall?.filmEnded) { _, w in
            guard w == true, let h = store.hall, case .collection(let cid, _) = h.target else { return }
            let films = store.filmsOf(store.collection(cid))
            let next = films.indices.contains(h.filmIndex + 1) ? films[h.filmIndex + 1].title : ""
            announce("Фільм \(h.filmIndex + 1) з \(films.count) завершено. Через \(AppStore.autoNextSeconds) секунд сам почнеться «\(next)». Щоб перейти зараз, натисніть «Наступний фільм»")
            Task { @MainActor in
                try? await Task.sleep(nanoseconds: 800_000_000)
                focus = .next
            }
        }
        // US-13: наступний / попередній / вибраний зі списку фільм (лише за дією людини)
        .onChange(of: store.hall?.filmIndex) { old, new in
            guard let new, new != old, let h = store.hall, case .collection(let cid, _) = h.target else { return }
            let films = store.filmsOf(store.collection(cid))
            guard films.indices.contains(new) else { return }
            let none = store.state(films[new].id).isReady ? "" : ". Звукоопису немає: фільм не завантажено"
            announce("Фільм «\(films[new].title)» \(new + 1) з \(films.count) в добірці\(none)")
        }
        // Навушники повернули під час паузи людини: сама пауза не знімається — підказуємо, що робити (звучить уже в навушнику).
        // Якщо навушник заглушив звукоопис, звук повертається сам (ядро) — голосу немає, лише тихий сигнал.
        .onChange(of: store.headphones) { old, new in
            guard old == false, new == true, store.hall?.phase == .playing, store.hall?.isPaused == true else { return }
            announce("Навушники підключено. Щоб продовжити, натисніть «Продовжити»")
        }
        // Фільм без звукопису дозавантажився просто в залі → знаходимо місце за звуком, як після «Синхронізувати знову»
        .onChange(of: store.hall.map { store.currentFilmReady($0) }) { old, new in
            guard old == false, new == true, store.hall?.phase == .playing else { return }
            store.resyncInPlace()
        }
        .onChange(of: confirmEnd) { _, shown in
            if !shown { Task { @MainActor in try? await Task.sleep(nanoseconds: 400_000_000); focus = .end } }
        }
    }

    // MARK: Екран

    @ViewBuilder
    private func screen(_ h: HallSession) -> some View {
        let film = store.currentFilm(h)
        let coll: FilmCollection? = { if case .collection(let cid, _) = h.target { return store.collection(cid) } else { return nil } }()
        let films = coll.map { store.filmsOf($0) } ?? []
        let idx = h.filmIndex
        let progress = store.positionText(h.position, h)
        let progressVoice = store.positionVoice(h.position, h)
        // Пауза людини + навушники від'єднано: «Продовжити» недоступне. Заглушення (дзвінок, навушник…) — окремо, див. нижче.
        let pausedNoHeadphones = !store.headphones && h.isPaused
        let headphonesMute = h.muteCauses.contains(.headphones)
        // Переривання (дзвінок, Siri, будильник, інший застосунок): не користувач і не навушники.
        let cause = Interruption.allCases.first { $0 != .user && $0 != .headphones && h.muteCauses.contains($0) }
        let interrupted = cause != nil
        // Кнопка паузи й бічні кнопки приглушені (не клікабельні), коли звук вимкнено не людиною: без навушників чи перериванням.
        let mainDisabled = pausedNoHeadphones || headphonesMute || interrupted
        let sideDisabled = !store.headphones || headphonesMute || interrupted
        let resumeMode = h.isPaused
        // Людина сама перемикає фільми добірки: видимі кнопки «Попередній» / «Наступний» (і дії ротора на заголовку).
        let prevFilm = idx > 0 && films.indices.contains(idx - 1) ? films[idx - 1] : nil
        let nextFilm = films.indices.contains(idx + 1) ? films[idx + 1] : nil
        let muted = h.mutedBy != nil || h.unmuteFailed
        let belowHint = hintText(h, film: film, hasNext: nextFilm != nil, pausedNoHeadphones: pausedNoHeadphones,
                                 headphonesMute: headphonesMute, collection: coll != nil)

        DDHallScreen {
            // Шапка: назва фільму → статус → рядок добірки (сірий, синя лише іконка). Підказка — під кнопками.
            VStack(alignment: .leading, spacing: 8) {
                DDFilmTitle(film.title)
                    .modifier(E_JumpActions(prev: prevFilm.map { ("Попередній: \($0.title)", { jump(idx - 1) }) },
                                            next: nextFilm.map { ("Наступний: \($0.title)", { jump(idx + 1) }) }))
                VStack(alignment: .leading, spacing: 8) {
                if pausedNoHeadphones {
                    DDBanner(title: "Навушники від'єднано",
                             message: "Звукоопис на паузі. Підключіть навушники, щоб продовжити")
                } else if muted {
                    // Екран як під час фільму («Програвання, …», фільм іде далі), лише зі статусом без звуку або причиною переривання.
                    if let cause {
                        let (word, voiceWord) = Self.causeNames[cause] ?? ("Без звуку", "")
                        DDStatus("\(word), \(progress)", voice: "Програвання без звуку, \(voiceWord), \(progressVoice)", emphasized: true)
                    } else {
                        DDStatus("Без звуку, \(progress)", voice: "Програвання без звуку, \(progressVoice)", emphasized: true)
                    }
                } else if h.filmEnded, films.indices.contains(idx + 1) {
                    // Наступний фільм вмикається сам за таймером на кнопці; людина може перейти раніше або втрутитись (пауза, список).
                    DDStatus("Фільм \(idx + 1) завершено. Далі — «\(films[idx + 1].title)»")
                } else if h.isPaused {
                    DDStatus("На паузі, \(progress)", voice: "На паузі, \(progressVoice)", emphasized: true)
                        .accessibilityHint("«Продовжити» — з того місця, де зупинили. Фільм у залі пішов далі — «Синхронізувати знову»")
                } else if !store.currentFilmReady(h) {
                    missingAudio(film: film, collection: coll)
                } else {
                    DDStatus("Програвання, \(progress)", voice: "Програвання, \(progressVoice)", emphasized: true)
                        // Підказку можна перечитати: вона — підказка до статусу, а не окремий елемент між статусом і кнопками
                        // (тест персон: зайвий свайп у залі). Для зрячих супутників текст лишається на екрані.
                        .accessibilityHint(coll == nil ? E_playingHint.replacingOccurrences(of: "\n", with: " ") : "")
                }
                }
                if coll != nil {
                    E_CollectionRow(position: idx + 1, total: films.count, collectionTitle: coll?.title ?? "") { store.cancelAutoNext(); showList = true }
                }
            }

            // Головна кнопка — рівно по центру екрана (не залежить від висоти тексту зверху й кнопок знизу);
            // у дереві доступності стоїть одразу після статусу. Навколо — «Попередній» / «Наступний» (64 pt, з підписами, відступ 36),
            // під блоком кнопок по центру — підказка (16 pt, білим).
            let canMute = !h.needsUnmute && !h.isPaused && h.phase == .playing && !h.filmEnded
            let speakerIcon = muted ? (mainDisabled ? "speaker.slash.fill" : "speaker.wave.2.fill") : (resumeMode ? "play.fill" : "pause.fill")
            let showCap = muted && !mainDisabled
            GeometryReader { g in
                let midY = UIScreen.main.bounds.midY - g.frame(in: .global).minY
                ZStack(alignment: .top) {
                    // Порядок для VoiceOver — попередній, пауза, наступний.
                    HStack(spacing: 36) {
                        if coll != nil {
                            E_FilmSwitchButton(icon: "backward.end.fill", caption: "Попередній",
                                               label: "Попередній фільм: \(prevFilm?.title ?? "")",
                                               disabledLabel: prevFilm == nil ? "Це перший фільм добірки" : "Попередній фільм: \(prevFilm?.title ?? ""). Зараз немає звуку",
                                               enabled: prevFilm != nil && !sideDisabled) { jump(idx - 1) }
                        }
                        E_MainButton(label: mainLabel(h, pausedNoHeadphones: pausedNoHeadphones, headphonesMute: headphonesMute, interrupted: interrupted),
                                     icon: speakerIcon,
                                     disabled: mainDisabled,
                                     caption: showCap ? "Увімкнути звук" : nil) {
                            mainAction(h)
                        }
                        .frame(width: 140)
                        .accessibilityFocused($focus, equals: .main)
                        .accessibilityActions { if canMute { Button("Вимкнути звук") { store.mute(.user); announce("Звук вимкнено") } } }   // ротор «Дії»: швидкий шлях
                        if coll != nil {
                            E_FilmSwitchButton(icon: "forward.end.fill", caption: "Наступний",
                                               label: "Наступний фільм: \(nextFilm?.title ?? "")",
                                               disabledLabel: nextFilm == nil ? "Це останній фільм добірки" : "Наступний фільм: \(nextFilm?.title ?? ""). Зараз немає звуку",
                                               enabled: nextFilm != nil && !sideDisabled) { jump(idx + 1) }
                        }
                    }
                    .frame(width: g.size.width, height: 140)
                    .offset(y: midY - 70)

                    if let belowHint {
                        Text(belowHint)
                            .font(.system(size: 16)).foregroundStyle(DD.label)
                            .multilineTextAlignment(.center)
                            .fixedSize(horizontal: false, vertical: true)
                            .frame(width: g.size.width, alignment: .center)
                            .offset(y: midY + 126)
                    }
                }
            }
            .frame(height: 120)

            E_PlaybackLayout {
                EmptyView()
            } bottom: {
                // «Синхронізувати знову» — на всю ширину (приглушена без звуку); нижче «Завершити сеанс».
                VStack(spacing: 10) {
                    E_SideButton(label: "Синхронізувати знову", icon: "arrow.triangle.2.circlepath", disabled: sideDisabled,
                                 disabledHint: store.headphones ? "Зараз немає звуку" : "Підключіть навушники") { store.resyncInPlace() }   // те саме, що Magic Tap
                        .accessibilityFocused($focus, equals: .resync)
                }
                .padding(.bottom, 4)
                // Добірка: «Наступний фільм» з'являється лише коли фільм завершено — з таймером автопереходу.
                // Інакше людина вибирає фільм сама: дотик на рядку добірки → список (або ротор «Дії» на заголовку).
                if h.filmEnded, let nextFilm {
                    DDButton("Наступний фільм: \(nextFilm.title)" + (h.nextCountdown.map { " · \($0) с" } ?? ""), style: .tinted) { jump(idx + 1) }
                        .accessibilityLabel("Наступний фільм: \(nextFilm.title)")   // секунди на кнопці VoiceOver не читає — вони тікали б щосекунди
                        .accessibilityFocused($focus, equals: .next)
                }
                // Завершити сеанс → «Перегляд завершено». Укриття / вихід із застосунку пауза ловить сама (фон, тривога).
                DDButton("Завершити сеанс", style: .secondary) { confirmEnd = true }
                    .accessibilityFocused($focus, equals: .end)
            }
        }
        // Magic Tap (подвійний дотик двома пальцями) = «Синхронізувати знову» на місці; без звуку — «Увімкнути звук».
        // Паузу — кнопкою навушника.
        .ddMagicTap {
            if !store.headphones { announce("Підключіть навушники") }
            else if store.hall?.needsUnmute == true { store.unmute() }
            else { store.resyncInPlace() }
        }
        // Escape не закриває сеанс одразу, а питає — як «Завершити сеанс».
        .ddEscape { confirmEnd = true }
        .ddConfirm($confirmEnd, title: "Завершити сеанс?",
                   message: "Звукоопис вимкнеться. Щоб повернутися, увімкніть звукоопис знову й запустіть синхронізацію",
                   destructive: "Завершити сеанс") {
            store.endSession()
        }
        .sheet(isPresented: $showList) {
            if let c = coll { E_FilmList(collectionID: c.id) }
        }
    }

    private static let causeNames: [Interruption: (String, String)] = [
        .call: ("Дзвінок", "дзвінок"), .siri: ("Siri", "Siri"), .alarm: ("Будильник", "будильник"), .otherApp: ("Інший застосунок", "інший застосунок"),
    ]

    /// Підказка під блоком кнопок (по центру): те, що раніше стояло під статусом. Умови — ті самі, що в `screen`.
    private func hintText(_ h: HallSession, film: Film, hasNext: Bool, pausedNoHeadphones: Bool, headphonesMute: Bool, collection: Bool) -> String? {
        if pausedNoHeadphones { return nil }
        if h.mutedBy != nil || h.unmuteFailed {
            if headphonesMute { return "Навушники від'єднано. Підключіть їх" }
            let causes = Interruption.allCases.filter { $0 != .user && $0 != .headphones && h.muteCauses.contains($0) }
            if let c = causes.last {
                switch c {
                case .call: return "Іде дзвінок. Звук повернеться сам"
                case .siri: return "Говорить Siri. Звук повернеться сам"
                case .alarm: return "Спрацював будильник чи таймер. Звук повернеться сам"
                case .otherApp: return "Звук забрав інший застосунок. Він повернеться сам"
                default: return nil
                }
            }
            if h.muteCauses.isEmpty && h.unmuteFailed { return "Звук не повернувся. Увімкніть його" }
            return nil
        }
        if h.filmEnded, hasNext {
            return h.nextCountdown == nil ? "Щоб перейти, натисніть «Наступний фільм»"
                                          : "Наступний фільм почнеться сам. Щоб перейти зараз, натисніть «Наступний фільм»"
        }
        if h.isPaused { return nil }
        if !store.currentFilmReady(h) {
            switch store.state(film.id) {
            case .downloading, .updating: return "Коли звукоопис завантажиться, він увімкнеться сам"
            default: return nil
            }
        }
        return nil
    }

    /// Для поточного фільму добірки звукопису немає: одразу даємо його завантажити (лише всю добірку — окремо фільм із добірки не вантажимо).
    @ViewBuilder
    private func missingAudio(film: Film, collection coll: FilmCollection?) -> some View {
        switch store.state(film.id) {
        case .downloading(let p), .updating(let p):
            DDStatus("Завантажується звукоопис, \(Fmt.percent(p))")
        case .failed:
            DDBanner(title: "Не вдалося завантажити", message: "Перевірте інтернет і спробуйте ще раз",
                     buttonTitle: "Спробувати ще раз") { store.retry(film.id) }
        case .noSpace:
            DDBanner(title: "Немає місця", message: "Видаліть переглянуті фільми в «Завантажених»")
        default:
            DDBanner(title: "Звукоопису немає",
                     message: "Для цього фільму звукоопис не завантажено.",
                     buttonTitle: coll.map { "Завантажити всю добірку, \(store.targetMB(.collection($0.id, start: 0))) МБ" } ?? "Завантажити звукоопис") {
                if let c = coll { store.downloadAll(c) } else { store.download(film.id) }
            }
        }
    }

    private func mainAction(_ h: HallSession) {
        if h.needsUnmute { store.unmute() } else { E_setPaused(store, !h.isPaused) }
    }

    private func mainLabel(_ h: HallSession, pausedNoHeadphones: Bool, headphonesMute: Bool, interrupted: Bool) -> String {
        if pausedNoHeadphones { return "Продовжити: підключіть навушники" }
        if headphonesMute { return "Увімкнути звук: підключіть навушники" }
        if interrupted { return "Звук повернеться сам, коли закінчиться переривання" }
        if h.needsUnmute { return "Увімкнути звук" }
        return h.isPaused ? "Продовжити" : "Пауза"
    }

    /// Перехід → знову Синхронізація; «Успіх» прозвучить лише коли фільм справді знайдено.
    private func jump(_ i: Int) { store.jumpToCollectionFilm(i) }
}

/// Рядок під статусом: «Фільм 2 з 5 · <добірка>» сірим (синя лише іконка list) і шевроном — відкриває список фільмів добірки.
private struct E_CollectionRow: View {
    let position: Int
    let total: Int
    let collectionTitle: String
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            HStack(spacing: 8) {
                Image(systemName: "list.bullet").font(.subheadline.weight(.semibold)).foregroundStyle(DD.blue)   // синя лише іконка
                Text("Фільм \(position) з \(total) · \(collectionTitle)")
                    .font(.body)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Image(systemName: "chevron.right").font(.footnote.weight(.semibold))
            }
            .foregroundStyle(DD.label2)
            .frame(minHeight: 44)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Фільм \(position) з \(total) в добірці «\(collectionTitle)». Відкрити список фільмів добірки")
        .accessibilityAddTraits(.isButton)
    }
}

/// Ротор «Дії» на заголовку фільму добірки: «Наступний: …», «Попередній: …» (лише ті, що є).
private struct E_JumpActions: ViewModifier {
    let prev: (String, () -> Void)?
    let next: (String, () -> Void)?
    func body(content: Content) -> some View {
        content.modifier(E_OptAction(action: next)).modifier(E_OptAction(action: prev))
    }
}

private struct E_OptAction: ViewModifier {
    let action: (String, () -> Void)?
    @ViewBuilder func body(content: Content) -> some View {
        if let action { content.accessibilityAction(named: Text(action.0)) { action.1() } } else { content }
    }
}

// MARK: - US-13 · Список фільмів добірки · Вибір фільму

struct E_FilmList: View {
    @EnvironmentObject var store: AppStore
    @Environment(\.dismiss) private var dismiss
    let collectionID: String

    var body: some View {
        let c = store.collection(collectionID)
        let films = store.filmsOf(c)
        let current = store.hall?.filmIndex ?? 0
        DDScreen {
            DDHeading("Фільми добірки")
            DDStatus(c.title)
            ForEach(Array(films.enumerated()), id: \.offset) { i, f in
                let isCurrent = i == current
                Button {
                    dismiss()
                    store.jumpToCollectionFilm(i)
                } label: {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("\(i + 1). \(f.title)").font(.body).foregroundStyle(DD.label)
                        Text("\(Fmt.short(f.minutes)) · \(store.statusVoice(f.id))\(isCurrent ? " · Зараз звучить" : "")")
                            .font(.subheadline).foregroundStyle(DD.label2)
                    }
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("\(i + 1). \(f.title), \(Fmt.voice(f.minutes)), \(store.statusVoice(f.id))\(isCurrent ? ", зараз звучить" : "")")
                .accessibilityAddTraits(.isButton)
            }
            DDButton("Закрити список", style: .secondary) { dismiss() }
        }
        .onAppear { announce("Фільми добірки") }
    }
}

// MARK: - US-10 · Екран блокування · Медіаконтроли

/// Заповнює «Зараз грає» і play/pause. Без повзунка, next/prev і перемотування (щоб не було фальшивої синхронізації).
private struct E_NowPlayingModifier: ViewModifier {
    @EnvironmentObject var store: AppStore

    func body(content: Content) -> some View {
        #if os(iOS)
        content
            .onAppear { E_NowPlaying.start(store); E_NowPlaying.update(store) }
            .onDisappear { E_NowPlaying.stop() }
            .onChange(of: store.hall?.position) { _, _ in E_NowPlaying.update(store) }
            .onChange(of: store.hall?.isPaused) { _, _ in E_NowPlaying.update(store) }
            .onChange(of: store.hall?.muteCauses) { _, _ in E_NowPlaying.update(store) }
            .onChange(of: store.hall?.unmuteFailed) { _, _ in E_NowPlaying.update(store) }
            .onChange(of: store.hall?.filmIndex) { _, _ in E_NowPlaying.update(store) }
        #else
        content
        #endif
    }
}

#if os(iOS)
@MainActor
private enum E_NowPlaying {
    static func start(_ store: AppStore) {
        let c = MPRemoteCommandCenter.shared()
        c.pauseCommand.isEnabled = true
        c.playCommand.isEnabled = true
        c.pauseCommand.addTarget { _ in
            Task { @MainActor in E_setPaused(store, true) }
            return .success
        }
        c.playCommand.addTarget { _ in
            Task { @MainActor in E_setPaused(store, false) }
            return .success
        }
        // Кнопка на дротовому навушнику / AirPods надсилає саме toggle.
        c.togglePlayPauseCommand.isEnabled = true
        c.togglePlayPauseCommand.addTarget { _ in
            Task { @MainActor in E_togglePaused(store) }
            return .success
        }
        // Малий значок «Синхронізувати знову» (TBD з девами): закладка = те саме, що Magic Tap у залі.
        c.bookmarkCommand.isEnabled = true
        c.bookmarkCommand.localizedTitle = "Синхронізувати знову"
        c.bookmarkCommand.addTarget { _ in
            Task { @MainActor in if store.headphones { store.resyncInPlace() } }
            return .success
        }
        for cmd in [c.nextTrackCommand, c.previousTrackCommand, c.skipForwardCommand, c.skipBackwardCommand,
                    c.seekForwardCommand, c.seekBackwardCommand, c.changePlaybackPositionCommand] {
            cmd.isEnabled = false
        }
    }

    static func update(_ store: AppStore) {
        guard let h = store.hall else { return }
        let f = store.currentFilm(h)
        // Без звуку на екрані блокування видно причину; play = «Увімкнути звук» (див. E_setPaused).
        let artist = h.mutedBy.map { "Без звуку · \($0.title)" } ?? (h.unmuteFailed ? "Звук не повернувся сам" : "Звукоопис · Docudays")
        MPNowPlayingInfoCenter.default().nowPlayingInfo = [
            MPMediaItemPropertyTitle: f.title,
            MPMediaItemPropertyArtist: artist,
            MPMediaItemPropertyPlaybackDuration: Double(f.minutes * 60),
            MPNowPlayingInfoPropertyElapsedPlaybackTime: Double(h.position),
            MPNowPlayingInfoPropertyPlaybackRate: (h.isPaused || h.needsUnmute) ? 0.0 : 1.0,
        ]
    }

    static func stop() {
        let c = MPRemoteCommandCenter.shared()
        c.pauseCommand.removeTarget(nil)
        c.playCommand.removeTarget(nil)
        c.togglePlayPauseCommand.removeTarget(nil)
        c.bookmarkCommand.removeTarget(nil)
        MPNowPlayingInfoCenter.default().nowPlayingInfo = nil
    }
}
#endif

/// Підказка «Грає»: що відбувається, як змінити гучність і що буде, якщо заблокувати телефон.
let E_playingHint = """
Звукоопис грає в навушнику.
Гучніше чи тихіше — бічними кнопками телефону.
Телефон можна заблокувати — звукоопис гратиме далі.
"""
