import SwiftUI

// MARK: - Кнопки

enum DDButtonStyle {
    case primary      // Filled: синя, чорний текст (удома)
    case tinted       // Tinted: темно-синя підкладка, білий текст (у залі)
    case secondary    // Plain: синій текст на чорному
    case destructive  // Plain: червоний текст на чорному
    case resync       // Tinted зі світлішим синім текстом («Синхронізувати знову»)
}

/// Головна/другорядна кнопка на всю ширину. Неактивна кнопка лишається у фокусі VoiceOver
/// і пояснює причину через `disabledHint` (S7: «…. Спершу дозвольте мікрофон»).
struct DDButton: View {
    let title: String
    var style: DDButtonStyle = .primary
    var disabled = false
    var disabledHint: String? = nil
    /// Контурна кнопка: синя обводка ~1.5 pt (другорядні дії).
    var outline = false
    let action: () -> Void

    init(_ title: String, style: DDButtonStyle = .primary, outline: Bool = false, disabled: Bool = false, disabledHint: String? = nil, action: @escaping () -> Void) {
        self.title = title; self.style = style; self.outline = outline; self.disabled = disabled; self.disabledHint = disabledHint; self.action = action
    }

    var body: some View {
        Button(action: { if !disabled { action() } }) {
            Text(title)
                .font(.body.weight(style == .primary || style == .tinted || style == .resync ? .semibold : .regular))
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, minHeight: 50)
                .padding(.horizontal, 12)
                .foregroundStyle(fg)
                .background(bg, in: RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(strokeColor, lineWidth: outline && !disabled ? 1.5 : 1))
        }
        .buttonStyle(.plain)
        .accessibilityLabel(disabled ? [title, disabledHint].compactMap { $0 }.joined(separator: ". ") : title)
        .accessibilityAddTraits(disabled ? [] : .isButton)
        .accessibilityRemoveTraits(disabled ? .isButton : [])
        .accessibilityValue(disabled ? "неактивна" : "")
    }

    private var strokeColor: Color {
        if disabled { return DD.label2 }
        if outline { return DD.blue }
        switch style {
        case .tinted, .resync: return DD.blue.opacity(0.55)
        default: return .clear
        }
    }
    private var fg: Color {
        if disabled { return DD.label2 }
        switch style {
        case .primary: return .black
        case .tinted: return DD.label
        case .secondary: return DD.blue
        case .resync: return DD.lightBlue
        case .destructive: return DD.red
        }
    }
    private var bg: Color {
        if disabled { return .clear }
        switch style {
        case .primary: return DD.blue
        case .tinted, .resync: return DD.tintedBlue
        case .secondary, .destructive: return .clear
        }
    }
}

// MARK: - Тексти

/// Заголовок стану — перший фокус. VoiceOver: «[текст]. Заголовок».
struct DDHeading: View {
    let text: String
    var size: Font = .title.bold()
    init(_ text: String, size: Font = .title.bold()) { self.text = text; self.size = size }
    var body: some View {
        Text(text)
            .font(size)
            .foregroundStyle(DD.label)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityAddTraits(.isHeader)
    }
}

#if os(iOS)
/// Назва фільму: на всю ширину, перенос лише коли слово не вміщується. SwiftUI-`Text` у новому iOS вирівнює рядки
/// («2000 метрів / до Андріївки»), тому тут `UILabel` зі звичайним переносом.
struct DDFilmTitle: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        DDFilmTitleLabel(text: text)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(text)
            .accessibilityAddTraits(.isHeader)
    }
}

private struct DDFilmTitleLabel: UIViewRepresentable {
    let text: String
    func makeUIView(context: Context) -> UILabel {
        let l = UILabel()
        l.numberOfLines = 0
        l.lineBreakMode = .byWordWrapping
        l.adjustsFontForContentSizeCategory = true
        l.textColor = UIColor(DD.label)
        l.setContentHuggingPriority(.defaultLow, for: .horizontal)
        l.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
        l.font = UIFontMetrics(forTextStyle: .title1).scaledFont(for: .systemFont(ofSize: 28, weight: .bold))
        return l
    }
    func updateUIView(_ l: UILabel, context: Context) {
        // Стратегія переносу «без втручання»: за замовчуванням система переставляє слова, щоб не лишати коротку останню лінію.
        let ps = NSMutableParagraphStyle()
        ps.lineBreakMode = .byWordWrapping
        ps.lineBreakStrategy = []
        l.attributedText = NSAttributedString(string: text, attributes: [.paragraphStyle: ps, .font: l.font as Any, .foregroundColor: l.textColor as Any])
    }
    func sizeThatFits(_ proposal: ProposedViewSize, uiView l: UILabel, context: Context) -> CGSize? {
        let w = proposal.width ?? 320
        let fit = l.sizeThatFits(CGSize(width: w, height: .greatestFiniteMagnitude))
        return CGSize(width: w, height: ceil(fit.height))
    }
}
#endif

/// Рядок статусу (другий фокус). `voice` — що читає VoiceOver, якщо відрізняється від екрана.
struct DDStatus: View {
    let text: String
    var voice: String? = nil
    /// Виділений статус (напр. «На паузі»): жирний білий текст на блакитній плашці з рамкою.
    var emphasized = false
    init(_ text: String, voice: String? = nil, emphasized: Bool = false) {
        self.text = text; self.voice = voice; self.emphasized = emphasized
    }
    var body: some View {
        if emphasized {
            Text(text)
                .font(.headline.weight(.regular).monospacedDigit())
                .foregroundStyle(DD.label2)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
                .accessibilityLabel(voice ?? text)
        } else {
            Text(text)
                .font(.body)
                .foregroundStyle(DD.label2)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
                .accessibilityLabel(voice ?? text)
        }
    }
}

/// Звичайний абзац.
struct DDText: View {
    let text: String
    var secondary = false
    init(_ text: String, secondary: Bool = false) { self.text = text; self.secondary = secondary }
    var body: some View {
        Text(text)
            .font(.body)
            .foregroundStyle(secondary ? DD.label2 : DD.label)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Смуга прогресу (декоративна — прогрес озвучується текстом статусу).
struct DDProgress: View {
    let value: Double
    var body: some View {
        ProgressView(value: value).tint(DD.blue).accessibilityHidden(true)
    }
}

/// Декоративна іконка SF Symbol, прихована від VoiceOver.
struct DDIcon: View {
    let name: String
    var color: Color = DD.label2
    var size: CGFloat = 28
    var body: some View {
        Image(systemName: name).font(.system(size: size)).foregroundStyle(color).accessibilityHidden(true)
    }
}

/// Постер фільму (кадр із картки на сайті фестивалю) — для слабозрячих і зрячих супутників,
/// щоб упізнати фільм. Незрячим нічого не дає, тому VoiceOver його пропускає.
/// `width: nil` — на всю ширину; без зображення — сіра заглушка.
struct DDPoster: View {
    var name: String? = nil
    var width: CGFloat? = nil

    var body: some View {
        Color.clear
            .aspectRatio(700.0 / 460.0, contentMode: .fit)
            .frame(width: width)
            .overlay {
                if let name, let img = Assets.image(name) {
                    img.resizable().scaledToFill()
                } else {
                    DD.bg2.overlay(DDIcon(name: "film", size: width == nil ? 40 : 18))
                }
            }
            .clipShape(RoundedRectangle(cornerRadius: width == nil ? 12 : 6))
            .accessibilityHidden(true)
    }
}

/// Мініатюра добірки: колаж із постерів її фільмів (до 4) у тій самій рамці, що й постер фільму —
/// щоб назви в списку стояли в одну лінію, а зрячий супутник відрізняв добірку від фільму. VoiceOver пропускає.
struct DDCollage: View {
    let names: [String]
    var width: CGFloat? = nil

    var body: some View {
        let n = Array(names.prefix(4))
        Color.clear
            .aspectRatio(700.0 / 460.0, contentMode: .fit)
            .frame(width: width)
            .overlay {
                if n.isEmpty {
                    DD.bg2.overlay(DDIcon(name: "square.stack", size: width == nil ? 40 : 18))
                } else {
                    VStack(spacing: 1) {
                        tiles(Array(n.prefix(2)))
                        if n.count > 2 { tiles(Array(n.dropFirst(2))) }
                    }
                }
            }
            .clipShape(RoundedRectangle(cornerRadius: width == nil ? 12 : 6))
            .accessibilityHidden(true)
    }

    private func tiles(_ row: [String]) -> some View {
        HStack(spacing: 1) {
            ForEach(row, id: \.self) { name in
                Color.clear
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .overlay { if let img = Assets.image(name) { img.resizable().scaledToFill() } else { DD.bg2 } }
                    .clipped()
            }
        }
    }
}

/// Поле пошуку зі стандартним лейблом і кнопкою «Очистити пошук» (каталог, «Завантажені»).
struct DDSearchField: View {
    let prompt: String
    @Binding var text: String

    var body: some View {
        HStack(spacing: 8) {
            DDIcon(name: "magnifyingglass", size: 17)
            TextField(prompt, text: $text)
                .ddSearchField()
                .foregroundStyle(DD.label)
                .submitLabel(.search)
                .accessibilityLabel(prompt)
                .accessibilityAddTraits(.isSearchField)
            if !text.isEmpty {
                Button { text = ""; announce("Пошук очищено") } label: { DDIcon(name: "xmark.circle.fill", size: 17) }
                    .buttonStyle(.plain)
                    .frame(minWidth: 44, minHeight: 44)
                    .accessibilityLabel("Очистити пошук")
            }
        }
        .padding(.leading, 12)
        .frame(minHeight: 44)
        .background(DD.bg2, in: RoundedRectangle(cornerRadius: 12))
    }
}

// MARK: - Банер-помилка (S4)

/// Банер = 2 фокус-елементи: (1) «що сталося + що робити» одним елементом, (2) одна кнопка.
struct DDBanner: View {
    let title: String
    let message: String
    var buttonTitle: String? = nil
    var action: (() -> Void)? = nil

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .top, spacing: 10) {
                DDIcon(name: "exclamationmark.triangle.fill", color: DD.orange, size: 20)
                VStack(alignment: .leading, spacing: 4) {
                    Text(title).font(.headline).foregroundStyle(DD.label)
                    Text(message).font(.body).foregroundStyle(DD.label).fixedSize(horizontal: false, vertical: true)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("\(title). \(message)")

            if let buttonTitle, let action {
                DDButton(buttonTitle, style: .secondary, action: action)
                    .overlay(RoundedRectangle(cornerRadius: 12).stroke(DD.blue, lineWidth: 1))
            }
        }
        .padding(DD.pad)
        .background(Color.black, in: RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(DD.orange, lineWidth: 2))
    }
}

// MARK: - Рядки списків (S1, S2)

/// Custom action для ротора «Дії».
struct RowAction: Identifiable {
    let id = UUID()
    let name: String
    let handler: () -> Void
    init(_ name: String, _ handler: @escaping () -> Void) { self.name = name; self.handler = handler }
}

/// Рядок списку на всю ширину = один фокус-елемент. Тап — `onTap`, решта — custom actions.
struct DDRow: View {
    let title: String
    let subtitle: String
    var voice: String
    var icon: String? = nil
    var poster: String? = nil     // мініатюра постера (Posters.xcassets), прихована від VoiceOver
    var collage: [String] = []    // добірка: постери її фільмів (замість іконки — та сама ширина, що й постер)
    var actions: [RowAction] = []
    var onTap: (() -> Void)? = nil
    /// Статус окремим кольоровим словом в кінці підзаголовка (Завантажені: завантажено / оновлення / у процесі).
    var status: String? = nil
    var statusTint: Color = DD.label2
    var statusSuffix = ""         // після статусу, звичайним кольором: «· також у добірці «…»»
    @Environment(\.dynamicTypeSize) private var typeSize

    /// Значок статусу — колір не єдина ознака (зрячі з порушенням кольоросприйняття).
    private var statusIcon: String {
        switch statusTint {
        case DD.green: "checkmark.circle.fill"
        case DD.orange: "arrow.triangle.2.circlepath"
        case DD.blue: "arrow.down.circle.fill"
        default: "circle.dashed"
        }
    }

    var body: some View {
        // Великий шрифт: мініатюра поруч з'їла б ширину тексту — постер іде над назвою, більший.
        let posterOnTop = typeSize.isAccessibilitySize
        Button(action: { onTap?() }) {
            // Фото і текст — по верхньому краю; іконка зліва і стрілка справа лишаються по центру рядка.
            HStack(alignment: .top, spacing: 12) {
                if let icon { DDIcon(name: icon, size: 22).frame(maxHeight: .infinity) }
                if hasThumb, !posterOnTop { thumb(width: 76) }
                VStack(alignment: .leading, spacing: 3) {
                    if hasThumb, posterOnTop { thumb(width: nil).frame(maxWidth: 320).padding(.bottom, 6) }
                    Text(title).font(.body).foregroundStyle(DD.label).fixedSize(horizontal: false, vertical: true)
                    // Порожній підзаголовок не займає рядок — інакше назва «з'їжджає» вгору, а стрілка лишається по центру.
                    if !subtitle.isEmpty {
                        Text(subtitle).font(.subheadline).foregroundStyle(DD.label2).fixedSize(horizontal: false, vertical: true)
                    }
                    if let status {
                        Label { Text(status).font(.subheadline.weight(.semibold)) } icon: { Image(systemName: statusIcon).font(.subheadline) }
                            .foregroundStyle(statusTint)
                            .padding(.top, 2)
                    }
                    if !statusSuffix.isEmpty {
                        Text(statusSuffix.replacingOccurrences(of: " · ", with: ""))
                            .font(.footnote).foregroundStyle(DD.label2).fixedSize(horizontal: false, vertical: true)
                    }
                }
                Spacer(minLength: 0)
                if onTap != nil { DDIcon(name: "chevron.right", size: 14).frame(maxHeight: .infinity) }
            }
            .padding(.vertical, 10)   // повітря між рядком і розділювачами
            .frame(minHeight: 44)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(voice)
        .accessibilityAddTraits(onTap != nil ? .isButton : [])
        .modifier(RowActionsModifier(actions: actions))
    }
}

extension DDRow {
    private var hasThumb: Bool { poster != nil || !collage.isEmpty }
    @ViewBuilder private func thumb(width: CGFloat?) -> some View {
        if !collage.isEmpty { DDCollage(names: collage, width: width) }
        else if let poster { DDPoster(name: poster, width: width) }
    }
}

struct RowActionsModifier: ViewModifier {
    let actions: [RowAction]
    func body(content: Content) -> some View {
        actions.reduce(AnyView(content)) { view, a in
            AnyView(view.accessibilityAction(named: Text(a.name), a.handler))
        }
        .contextMenu {
            ForEach(actions) { a in Button(a.name, action: a.handler) }
        }
    }
}

extension DownloadState {
    /// Колір статусу в списках фільмів: зелений — завантажено, помаранчевий — є оновлення, синій — у процесі.
    var statusTint: Color {
        switch self {
        case .downloaded: DD.green
        case .updateAvailable: DD.orange
        case .downloading, .updating: DD.blue
        default: DD.label2
        }
    }
}

/// Рядок фільму зі стандартним VO-текстом S1 і custom actions S2.
struct FilmRow: View {
    @EnvironmentObject var store: AppStore
    let filmID: String
    var index: Int? = nil
    var total: Int? = nil
    var showCollection = false   // пошук: «також у добірці «…»» — щоб фільм із добірки вмикали як добірку
    var onTap: (() -> Void)? = nil

    var body: some View {
        let f = store.film(filmID)
        let inCol = showCollection ? store.collectionsWith(filmID).first : nil
        DDRow(
            title: f.title,
            subtitle: "\(f.kind) · \(Fmt.short(f.minutes))",
            voice: store.filmVoiceLabel(filmID, index: index, of: total) + (inCol.map { ", також у добірці \($0.title)" } ?? ""),
            poster: f.poster,
            actions: actions,
            onTap: onTap ?? { store.push(.film(filmID)) },
            // Той самий статус, що й у «Завантажених»: окремим кольоровим словом у підзаголовку.
            status: shortStatus,
            statusTint: store.state(filmID).statusTint,
            statusSuffix: inCol.map { " · також у добірці «\($0.title)»" } ?? ""
        )
    }

    private var shortStatus: String {
        switch store.state(filmID) {
        case .downloading(let p): return "завантажується, \(Fmt.percent(p))"
        case .downloaded: return "завантажено"
        default: return store.statusVoice(filmID)
        }
    }

    private var actions: [RowAction] {
        let st = store.state(filmID)
        var a: [RowAction] = []
        if st.isReady {
            a.append(RowAction("Увімкнути звукоопис") { store.requestSync(.film(filmID)) })
            a.append(RowAction("Видалити звукоопис") { store.hallAlert = .deleteFilm(filmID) })
        } else if !st.isActive {
            a.append(RowAction("Завантажити звукоопис") { store.download(filmID) })
        }
        return a
    }
}

/// Рядок добірки зі стандартним VO-текстом S1.
struct CollectionRow: View {
    @EnvironmentObject var store: AppStore
    let collectionID: String
    var index: Int? = nil
    var total: Int? = nil
    var onTap: (() -> Void)? = nil

    var body: some View {
        let c = store.collection(collectionID)
        DDRow(
            title: c.title,
            subtitle: "Добірка · \(Fmt.films(c.filmIDs.count)) · \(c.durationText) · \(store.collectionStatusVoice(c))",
            voice: store.collectionVoiceLabel(c, index: index, of: total),
            collage: store.filmsOf(c).compactMap(\.poster),
            actions: actions(c),
            onTap: onTap ?? { store.push(.collection(collectionID)) }
        )
    }

    private func actions(_ c: FilmCollection) -> [RowAction] {
        var a: [RowAction] = []
        let n = store.readyCount(c)
        if n > 0 { a.append(RowAction("Увімкнути звукоопис") { store.requestSync(store.collectionStartTarget(c.id)) }) }
        if n < c.filmIDs.count { a.append(RowAction("Завантажити всі фільми добірки") { store.downloadAll(c) }) }
        if n > 0 { a.append(RowAction("Видалити звукоописи добірки") { store.hallAlert = .deleteCollection(c.id) }) }
        return a
    }
}

// MARK: - Каркаси екранів

/// Стандартний прокручуваний екран: чорне тло, відступи 16, вертикальний стек.
struct DDScreen<Content: View>: View {
    var spacing: CGFloat = 16
    @ViewBuilder let content: () -> Content
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: spacing) { content() }
                .padding(DD.pad)
        }
        .background(DD.bg.ignoresSafeArea())
        .ddDismissKeyboardOnTap()
    }
}

/// Екран у залі: без навбару і таб-бару, мінімум елементів, без анімацій.
struct DDHallScreen<Content: View>: View {
    @ViewBuilder let content: () -> Content
    var body: some View {
        VStack(alignment: .leading, spacing: 20) { content() }
            .padding(DD.pad)
            .padding(.top, 24)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background(Color.black.ignoresSafeArea())
            .transaction { $0.animation = nil }
    }
}

// MARK: - Підтвердження (S3)

extension View {
    /// Нативний Alert: заголовок-питання, наслідок, деструктивна дія з повним лейблом + «Скасувати».
    func ddConfirm(_ isPresented: Binding<Bool>, title: String, message: String, destructive: String, action: @escaping () -> Void) -> some View {
        alert(title, isPresented: isPresented) {
            Button(destructive, role: .destructive, action: action)
            Button("Скасувати", role: .cancel) {}
        } message: {
            Text(message)
        }
    }

    /// Оголосити при появі екрана (після screenChanged).
    func announceOnAppear(_ text: String?) -> some View {
        onAppear { if let text { announce(text) } }
    }
}
