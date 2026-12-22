// Alle Texte. Jede Sprache hat genau eine Zeile je Schlüssel, in derselben Reihenfolge wie SCHLUESSEL.
// {n}, {name} und {code} werden ersetzt. tests/sprache.test.js prüft Vollständigkeit und Platzhalter.
export const SCHLUESSEL = `titel raetsel gegen leicht mittel schwer zwei online regel zurueck name erstellen code beitreten schickcode teilen
kopiert warten abbrechen nochmal menue allelevel naechstes geschafft daneben verlassenF weiterspielen verlassen partieweg freundgewinnt
drallF dralltext mitte fertig ziehen du pc spieler duDran dran offen weg verschieben voll halb acht foul f_weisse f_nichts f_falsch f_bande
g_achtGut g_achtFoul g_achtFrueh g_aufgabe g_schwarz g_leer gewonnen verloren gewinnt revanche antwort willRevanche stoesse kugeln tippkraft
allesweg codeFalsch keinServer keineVerb fenster keinRaum raumvoll einladung level gast ohneWerbung wiederherstellen danke kaufFehler
datenschutz videoTipp ansehen sprache`.split(/\s+/);

const roh = {
en: `Billiards|Billiard Puzzles|Play the computer|Easy|Medium|Hard|Two players, one phone|Play friends online|Pocket every colored ball. The black one must stay.|Back|Your name|Create game|Your friend's code|Join|Send this code to your friend:|Share invite
Link copied|The game starts once you are both here.|Cancel|Play again|Menu|All levels|Next level|Solved!|So close|Leave the game?|Keep playing|Leave|This game will be lost.|Your friend wins if you leave.
Where do you hit the cue ball?|Top makes it follow, bottom brings it back, the sides change how it leaves the cushion.|Center|Done|PULL|You|Computer|Player {n}|Your turn|{name}'s turn|Open table|Offline|Move the cue ball|Solids|Stripes|Now the 8 ball|Foul|Cue ball pocketed|No ball hit|Wrong ball hit first|No cushion after contact
8 ball pocketed|8 ball pocketed on a foul|8 ball pocketed too early|{name} gave up|The black ball must stay|No shots left|You win!|You lose|{name} wins!|Rematch|Waiting for an answer …|{name} wants a rematch!|Shots: {n}|Balls: {n}|Hint: power about {n}%
Pocket every ball|The code has 6 characters.|Can't reach the server. Are you online?|No connection, trying again …|This game is open in another window.|This game doesn't exist anymore.|Two players are already here.|Play pool with me! Code: {code}|Level {n}|Guest|Remove ads|Restore purchase|Thank you! Ads are gone.|The purchase didn't go through.
Privacy settings|Watch a short video to get a hint?|Watch|Language`,
de: `Billard|Billard-Rätsel|Gegen den Computer|Leicht|Mittel|Schwer|Zu zweit an einem Handy|Online gegen Freunde|Versenke alle farbigen Kugeln. Die schwarze muss liegen bleiben.|Zurück|Dein Name|Spiel erstellen|Code von deinem Freund|Beitreten|Schick deinem Freund diesen Code:|Einladung teilen
Link kopiert|Das Spiel startet, sobald ihr beide da seid.|Abbrechen|Nochmal|Menü|Alle Level|Nächstes Level|Geschafft!|Knapp daneben|Spiel verlassen?|Weiterspielen|Verlassen|Diese Partie geht verloren.|Dein Freund gewinnt dann.
Wo triffst du die Weiße?|Oben läuft sie nach, unten kommt sie zurück, seitlich ändert sie den Abprall an der Bande.|Mitte|Fertig|ZIEHEN|Du|Computer|Spieler {n}|Du bist dran|{name} ist dran|Noch offen|Nicht verbunden|Weiße verschieben|Volle|Halbe|Jetzt die Acht|Foul|Weiße versenkt|Keine Kugel getroffen|Falsche Kugel zuerst getroffen|Keine Bande nach dem Treffer
Acht versenkt|Acht mit Foul versenkt|Acht zu früh versenkt|{name} gibt auf|Die Schwarze muss liegen bleiben|Keine Stöße mehr übrig|Gewonnen!|Verloren|{name} gewinnt!|Revanche|Warte auf Antwort …|{name} möchte eine Revanche!|Stöße: {n}|Kugeln: {n}|Tipp: Kraft etwa {n} %
Versenke alle Kugeln|Der Code hat 6 Zeichen.|Server nicht erreichbar. Bist du online?|Keine Verbindung, neuer Versuch …|Das Spiel ist in einem anderen Fenster offen.|Dieses Spiel gibt es nicht mehr.|Hier spielen schon zwei.|Spiel Billard gegen mich! Code: {code}|Level {n}|Gast|Werbung entfernen|Kauf wiederherstellen|Danke! Die Werbung ist weg.|Der Kauf hat nicht geklappt.
Datenschutz-Einstellungen|Kurzes Video für einen Tipp ansehen?|Ansehen|Sprache`,
fr: `Billard|Énigmes de billard|Contre l'ordinateur|Facile|Moyen|Difficile|À deux sur un téléphone|En ligne entre amis|Empoche toutes les billes de couleur. La noire doit rester.|Retour|Ton nom|Créer une partie|Code de ton ami|Rejoindre|Envoie ce code à ton ami :|Partager l'invitation
Lien copié|La partie commence dès que vous êtes là tous les deux.|Annuler|Rejouer|Menu|Tous les niveaux|Niveau suivant|Réussi !|Presque !|Quitter la partie ?|Continuer|Quitter|Cette partie sera perdue.|Ton ami gagnera si tu pars.
Où frappes-tu la blanche ?|En haut elle suit, en bas elle revient, sur les côtés elle change le rebond sur la bande.|Centre|OK|TIRER|Toi|Ordinateur|Joueur {n}|À toi de jouer|Au tour de {name}|Table ouverte|Hors ligne|Déplace la blanche|Pleines|Rayées|Maintenant la 8|Faute|Blanche empochée|Aucune bille touchée|Mauvaise bille touchée|Pas de bande après le contact
Bille 8 empochée|Bille 8 empochée sur une faute|Bille 8 empochée trop tôt|{name} abandonne|La noire doit rester|Plus de coups|Gagné !|Perdu|{name} gagne !|Revanche|En attente de réponse …|{name} veut une revanche !|Coups : {n}|Billes : {n}|Indice : force environ {n} %
Empoche toutes les billes|Le code a 6 caractères.|Serveur injoignable. Es-tu en ligne ?|Pas de connexion, nouvel essai …|La partie est ouverte dans une autre fenêtre.|Cette partie n'existe plus.|Il y a déjà deux joueurs.|Joue au billard avec moi ! Code : {code}|Niveau {n}|Invité|Supprimer les pubs|Restaurer l'achat|Merci ! Les pubs ont disparu.|L'achat n'a pas abouti.
Confidentialité|Regarder une courte vidéo pour un indice ?|Regarder|Langue`,
es: `Billar|Puzles de billar|Contra el ordenador|Fácil|Medio|Difícil|Dos en un móvil|En línea con amigos|Mete todas las bolas de color. La negra debe quedarse.|Volver|Tu nombre|Crear partida|Código de tu amigo|Unirse|Envía este código a tu amigo:|Compartir invitación
Enlace copiado|La partida empieza cuando estéis los dos.|Cancelar|Otra vez|Menú|Todos los niveles|Siguiente nivel|¡Conseguido!|¡Casi!|¿Salir de la partida?|Seguir jugando|Salir|Perderás esta partida.|Tu amigo ganará si sales.
¿Dónde golpeas la blanca?|Arriba sigue, abajo vuelve, a los lados cambia el rebote en la banda.|Centro|Listo|TIRAR|Tú|Ordenador|Jugador {n}|Tu turno|Turno de {name}|Mesa abierta|Sin conexión|Mueve la blanca|Lisas|Rayadas|Ahora la 8|Falta|Blanca metida|Ninguna bola tocada|Primero tocaste la bola equivocada|Sin banda tras el contacto
Bola 8 metida|Bola 8 metida con falta|Bola 8 metida demasiado pronto|{name} se rinde|La negra debe quedarse|No quedan tiros|¡Has ganado!|Has perdido|¡Gana {name}!|Revancha|Esperando respuesta …|¡{name} quiere la revancha!|Tiros: {n}|Bolas: {n}|Pista: fuerza aprox. {n} %
Mete todas las bolas|El código tiene 6 caracteres.|No se puede conectar. ¿Tienes internet?|Sin conexión, reintentando …|La partida está abierta en otra ventana.|Esta partida ya no existe.|Ya hay dos jugadores.|¡Juega al billar conmigo! Código: {code}|Nivel {n}|Invitado|Quitar anuncios|Restaurar compra|¡Gracias! Ya no hay anuncios.|La compra no se ha completado.
Privacidad|¿Ver un vídeo corto para obtener una pista?|Ver|Idioma`,
it: `Biliardo|Puzzle di biliardo|Contro il computer|Facile|Medio|Difficile|In due su un telefono|Online con gli amici|Imbuca tutte le bilie colorate. La nera deve restare.|Indietro|Il tuo nome|Crea partita|Codice del tuo amico|Entra|Invia questo codice al tuo amico:|Condividi invito
Link copiato|La partita inizia quando ci siete entrambi.|Annulla|Rigioca|Menu|Tutti i livelli|Livello successivo|Risolto!|Per un pelo|Uscire dalla partita?|Continua|Esci|Questa partita andrà persa.|Se esci vince il tuo amico.
Dove colpisci la bianca?|In alto prosegue, in basso torna indietro, ai lati cambia il rimbalzo sulla sponda.|Centro|Fatto|TIRA|Tu|Computer|Giocatore {n}|Tocca a te|Tocca a {name}|Tavolo aperto|Non connesso|Sposta la bianca|Piene|Spezzate|Ora la 8|Fallo|Bianca imbucata|Nessuna bilia colpita|Colpita prima la bilia sbagliata|Nessuna sponda dopo il contatto
Bilia 8 imbucata|Bilia 8 imbucata con fallo|Bilia 8 imbucata troppo presto|{name} si arrende|La nera deve restare|Tiri finiti|Hai vinto!|Hai perso|Vince {name}!|Rivincita|In attesa di risposta …|{name} vuole la rivincita!|Tiri: {n}|Bilie: {n}|Aiuto: forza circa {n}%
Imbuca tutte le bilie|Il codice ha 6 caratteri.|Server non raggiungibile. Sei online?|Nessuna connessione, riprovo …|La partita è aperta in un'altra finestra.|Questa partita non esiste più.|Ci sono già due giocatori.|Gioca a biliardo con me! Codice: {code}|Livello {n}|Ospite|Rimuovi pubblicità|Ripristina acquisto|Grazie! Niente più pubblicità.|L'acquisto non è riuscito.
Privacy|Guardare un breve video per un aiuto?|Guarda|Lingua`,
'pt-BR': `Sinuca|Desafios de sinuca|Contra o computador|Fácil|Médio|Difícil|Dois em um celular|Online com amigos|Encaçape todas as bolas coloridas. A preta deve ficar.|Voltar|Seu nome|Criar partida|Código do seu amigo|Entrar|Envie este código ao seu amigo:|Compartilhar convite
Link copiado|A partida começa quando vocês dois estiverem aqui.|Cancelar|De novo|Menu|Todos os níveis|Próximo nível|Conseguiu!|Quase!|Sair da partida?|Continuar|Sair|Esta partida será perdida.|Seu amigo vence se você sair.
Onde você acerta a branca?|Em cima ela segue, embaixo ela volta, nos lados muda a tabela.|Centro|Pronto|PUXE|Você|Computador|Jogador {n}|Sua vez|Vez de {name}|Mesa aberta|Desconectado|Mova a branca|Lisas|Listradas|Agora a 8|Falta|Branca encaçapada|Nenhuma bola atingida|Bola errada atingida primeiro|Sem tabela após o contato
Bola 8 encaçapada|Bola 8 encaçapada com falta|Bola 8 encaçapada cedo demais|{name} desistiu|A preta deve ficar|Sem tacadas restantes|Você venceu!|Você perdeu|{name} venceu!|Revanche|Aguardando resposta …|{name} quer revanche!|Tacadas: {n}|Bolas: {n}|Dica: força de cerca de {n}%
Encaçape todas as bolas|O código tem 6 caracteres.|Servidor indisponível. Você está online?|Sem conexão, tentando de novo …|A partida está aberta em outra janela.|Esta partida não existe mais.|Já há dois jogadores aqui.|Jogue sinuca comigo! Código: {code}|Nível {n}|Convidado|Remover anúncios|Restaurar compra|Obrigado! Os anúncios sumiram.|A compra não foi concluída.
Privacidade|Assistir a um vídeo curto para ganhar uma dica?|Assistir|Idioma`,
nl: `Biljart|Biljartpuzzels|Tegen de computer|Makkelijk|Gemiddeld|Moeilijk|Samen op één telefoon|Online tegen vrienden|Pot alle gekleurde ballen. De zwarte moet blijven liggen.|Terug|Je naam|Spel maken|Code van je vriend|Meedoen|Stuur deze code naar je vriend:|Uitnodiging delen
Link gekopieerd|Het spel begint zodra jullie er allebei zijn.|Annuleren|Opnieuw|Menu|Alle levels|Volgend level|Gelukt!|Net niet|Spel verlaten?|Doorspelen|Verlaten|Dit potje gaat verloren.|Je vriend wint als je weggaat.
Waar raak je de witte?|Boven loopt hij door, onder komt hij terug, opzij verandert de stuit op de band.|Midden|Klaar|TREK|Jij|Computer|Speler {n}|Jij bent aan de beurt|{name} is aan de beurt|Nog open|Niet verbonden|Verplaats de witte|Hele|Halve|Nu de 8|Fout|Witte gepot|Geen bal geraakt|Verkeerde bal eerst geraakt|Geen band na contact
8 gepot|8 gepot met een fout|8 te vroeg gepot|{name} geeft op|De zwarte moet blijven liggen|Geen stoten meer over|Gewonnen!|Verloren|{name} wint!|Revanche|Wachten op antwoord …|{name} wil revanche!|Stoten: {n}|Ballen: {n}|Hint: kracht ongeveer {n}%
Pot alle ballen|De code heeft 6 tekens.|Server niet bereikbaar. Ben je online?|Geen verbinding, nieuwe poging …|Het spel is open in een ander venster.|Dit spel bestaat niet meer.|Er spelen hier al twee mensen.|Speel biljart tegen mij! Code: {code}|Level {n}|Gast|Advertenties verwijderen|Aankoop herstellen|Bedankt! De advertenties zijn weg.|De aankoop is niet gelukt.
Privacy-instellingen|Korte video bekijken voor een hint?|Bekijken|Taal`,
pl: `Bilard|Łamigłówki bilardowe|Przeciw komputerowi|Łatwy|Średni|Trudny|We dwoje na jednym telefonie|Online ze znajomymi|Wbij wszystkie kolorowe bile. Czarna musi zostać.|Wstecz|Twoje imię|Utwórz grę|Kod od znajomego|Dołącz|Wyślij ten kod znajomemu:|Udostępnij zaproszenie
Link skopiowany|Gra ruszy, gdy oboje tu będziecie.|Anuluj|Jeszcze raz|Menu|Wszystkie poziomy|Następny poziom|Udało się!|Prawie!|Opuścić grę?|Graj dalej|Opuść|Ta partia przepadnie.|Jeśli wyjdziesz, znajomy wygra.
Gdzie uderzasz białą?|U góry pójdzie dalej, u dołu wróci, z boku zmieni odbicie od bandy.|Środek|Gotowe|CIĄGNIJ|Ty|Komputer|Gracz {n}|Twoja kolej|Teraz gra {name}|Stół otwarty|Brak połączenia|Przesuń białą|Pełne|Połówki|Teraz ósemka|Faul|Biała wbita|Nie trafiono żadnej bili|Najpierw trafiono złą bilę|Brak bandy po kontakcie
Ósemka wbita|Ósemka wbita z faulem|Ósemka wbita za wcześnie|{name} poddaje grę|Czarna musi zostać|Brak uderzeń|Wygrana!|Przegrana|Wygrywa {name}!|Rewanż|Czekam na odpowiedź …|{name} chce rewanżu!|Uderzenia: {n}|Bile: {n}|Wskazówka: siła ok. {n}%
Wbij wszystkie bile|Kod ma 6 znaków.|Serwer niedostępny. Masz internet?|Brak połączenia, ponawiam …|Gra jest otwarta w innym oknie.|Ta gra już nie istnieje.|Gra tu już dwoje graczy.|Zagraj ze mną w bilard! Kod: {code}|Poziom {n}|Gość|Usuń reklamy|Przywróć zakup|Dziękujemy! Reklamy zniknęły.|Zakup się nie udał.
Prywatność|Obejrzeć krótki film, by dostać wskazówkę?|Obejrzyj|Język`,
tr: `Bilardo|Bilardo Bulmacaları|Bilgisayara karşı|Kolay|Orta|Zor|Tek telefonda iki kişi|Arkadaşlarla çevrimiçi|Tüm renkli topları cebe sok. Siyah top masada kalmalı.|Geri|Adın|Oyun oluştur|Arkadaşının kodu|Katıl|Bu kodu arkadaşına gönder:|Daveti paylaş
Bağlantı kopyalandı|İkiniz de gelince oyun başlar.|İptal|Tekrar|Menü|Tüm bölümler|Sonraki bölüm|Başardın!|Az kaldı|Oyundan çıkılsın mı?|Devam et|Çık|Bu oyun kaybedilecek.|Çıkarsan arkadaşın kazanır.
Beyaz topa nereden vuruyorsun?|Üstten vurursan takip eder, alttan geri gelir, yandan banttan sekişi değişir.|Orta|Tamam|ÇEK|Sen|Bilgisayar|Oyuncu {n}|Sıra sende|Sıra: {name}|Masa açık|Bağlı değil|Beyaz topu taşı|Düz|Çizgili|Şimdi 8 numara|Faul|Beyaz top cebe girdi|Hiçbir topa değmedi|Önce yanlış topa değdi|Temastan sonra bant yok
8 numara girdi|8 numara faulle girdi|8 numara çok erken girdi|{name} pes etti|Siyah top masada kalmalı|Vuruş hakkı bitti|Kazandın!|Kaybettin|{name} kazandı!|Rövanş|Yanıt bekleniyor …|{name} rövanş istiyor!|Vuruş: {n}|Top: {n}|İpucu: güç yaklaşık %{n}
Tüm topları cebe sok|Kod 6 karakterdir.|Sunucuya ulaşılamıyor. Çevrimiçi misin?|Bağlantı yok, yeniden deneniyor …|Oyun başka bir pencerede açık.|Bu oyun artık yok.|Burada zaten iki kişi oynuyor.|Benimle bilardo oyna! Kod: {code}|Bölüm {n}|Misafir|Reklamları kaldır|Satın alımı geri yükle|Teşekkürler! Reklamlar kalktı.|Satın alma tamamlanamadı.
Gizlilik ayarları|İpucu için kısa bir video izlensin mi?|İzle|Dil`,
ru: `Бильярд|Бильярдные головоломки|Против компьютера|Легко|Средне|Сложно|Вдвоём на одном телефоне|Онлайн с друзьями|Забейте все цветные шары. Чёрный должен остаться.|Назад|Ваше имя|Создать игру|Код друга|Войти|Отправьте этот код другу:|Поделиться приглашением
Ссылка скопирована|Игра начнётся, когда вы оба будете здесь.|Отмена|Ещё раз|Меню|Все уровни|Следующий уровень|Получилось!|Почти!|Выйти из игры?|Играть дальше|Выйти|Эта партия будет проиграна.|Если вы выйдете, победит друг.
Куда бить по битку?|Сверху — катится вперёд, снизу — возвращается, сбоку — меняет отскок от борта.|Центр|Готово|ТЯНИ|Вы|Компьютер|Игрок {n}|Ваш ход|Ходит {name}|Стол открыт|Не в сети|Переставьте биток|Сплошные|Полосатые|Теперь восьмёрка|Фол|Биток забит|Ни один шар не задет|Сначала задет не тот шар|Нет борта после касания
Восьмёрка забита|Восьмёрка забита с фолом|Восьмёрка забита слишком рано|{name} сдаётся|Чёрный должен остаться|Удары закончились|Победа!|Поражение|Победитель: {name}!|Реванш|Ждём ответа …|{name} хочет реванш!|Удары: {n}|Шары: {n}|Подсказка: сила около {n} %
Забейте все шары|В коде 6 символов.|Сервер недоступен. Есть интернет?|Нет связи, пробуем снова …|Игра открыта в другом окне.|Этой игры больше нет.|Здесь уже играют двое.|Сыграй со мной в бильярд! Код: {code}|Уровень {n}|Гость|Убрать рекламу|Восстановить покупку|Спасибо! Рекламы больше нет.|Покупка не удалась.
Конфиденциальность|Посмотреть короткое видео ради подсказки?|Смотреть|Язык`,
ar: `بلياردو|ألغاز البلياردو|ضد الكمبيوتر|سهل|متوسط|صعب|لاعبان على هاتف واحد|العب مع الأصدقاء عبر الإنترنت|أسقط كل الكرات الملونة. يجب أن تبقى السوداء.|رجوع|اسمك|إنشاء لعبة|رمز صديقك|انضمام|أرسل هذا الرمز إلى صديقك:|مشاركة الدعوة
تم نسخ الرابط|تبدأ اللعبة عندما تكونان هنا معًا.|إلغاء|مرة أخرى|القائمة|كل المراحل|المرحلة التالية|أحسنت!|كدت تنجح|مغادرة اللعبة؟|متابعة اللعب|مغادرة|ستخسر هذه المباراة.|سيفوز صديقك إذا غادرت.
أين تضرب الكرة البيضاء؟|من الأعلى تتقدم، ومن الأسفل تعود، ومن الجانب يتغير ارتدادها عن الحافة.|الوسط|تم|اسحب|أنت|الكمبيوتر|اللاعب {n}|دورك|دور {name}|الطاولة مفتوحة|غير متصل|حرّك الكرة البيضاء|السادة|المخططة|الآن الكرة 8|خطأ|سقطت الكرة البيضاء|لم تُلمس أي كرة|لُمست كرة خاطئة أولًا|لا حافة بعد اللمس
سقطت الكرة 8|سقطت الكرة 8 مع خطأ|سقطت الكرة 8 مبكرًا|انسحب {name}|يجب أن تبقى السوداء|لم تبقَ ضربات|فزت!|خسرت|فاز {name}!|مباراة ثأر|في انتظار الرد …|يريد {name} مباراة ثأر!|الضربات: {n}|الكرات: {n}|تلميح: القوة حوالي {n}%
أسقط كل الكرات|الرمز من 6 أحرف.|تعذر الوصول إلى الخادم. هل أنت متصل؟|لا يوجد اتصال، إعادة المحاولة …|اللعبة مفتوحة في نافذة أخرى.|لم تعد هذه اللعبة موجودة.|يوجد لاعبان هنا بالفعل.|العب البلياردو معي! الرمز: {code}|المرحلة {n}|ضيف|إزالة الإعلانات|استعادة الشراء|شكرًا! اختفت الإعلانات.|لم تكتمل عملية الشراء.
إعدادات الخصوصية|مشاهدة فيديو قصير للحصول على تلميح؟|مشاهدة|اللغة`,
hi: `बिलियर्ड|बिलियर्ड पहेलियाँ|कंप्यूटर के विरुद्ध|आसान|मध्यम|कठिन|एक फ़ोन पर दो खिलाड़ी|दोस्तों के साथ ऑनलाइन|सभी रंगीन गेंदें पॉकेट करें। काली गेंद बची रहनी चाहिए।|वापस|आपका नाम|गेम बनाएँ|दोस्त का कोड|जुड़ें|यह कोड अपने दोस्त को भेजें:|निमंत्रण साझा करें
लिंक कॉपी हुआ|आप दोनों के आते ही गेम शुरू होगा।|रद्द करें|फिर से|मेन्यू|सभी लेवल|अगला लेवल|हो गया!|बस ज़रा सा चूके|गेम छोड़ें?|खेलते रहें|छोड़ें|यह गेम आप हार जाएँगे।|आपके जाने पर दोस्त जीत जाएगा।
सफ़ेद गेंद पर कहाँ मारें?|ऊपर मारने पर आगे जाती है, नीचे से लौटती है, किनारे से कुशन पर उछाल बदलता है।|बीच|ठीक है|खींचें|आप|कंप्यूटर|खिलाड़ी {n}|आपकी बारी|{name} की बारी|टेबल खुला है|कनेक्ट नहीं|सफ़ेद गेंद खिसकाएँ|सॉलिड|धारीदार|अब 8 नंबर|फ़ाउल|सफ़ेद गेंद पॉकेट हुई|कोई गेंद नहीं लगी|पहले ग़लत गेंद लगी|छूने के बाद कुशन नहीं लगा
8 नंबर पॉकेट हुई|8 नंबर फ़ाउल पर पॉकेट हुई|8 नंबर बहुत जल्दी पॉकेट हुई|{name} ने हार मानी|काली गेंद बची रहनी चाहिए|कोई शॉट नहीं बचा|आप जीत गए!|आप हार गए|{name} की जीत!|दोबारा मुक़ाबला|जवाब का इंतज़ार …|{name} दोबारा खेलना चाहते हैं!|शॉट: {n}|गेंदें: {n}|संकेत: ताक़त लगभग {n}%
सभी गेंदें पॉकेट करें|कोड में 6 अक्षर होते हैं।|सर्वर नहीं मिल रहा। क्या आप ऑनलाइन हैं?|कनेक्शन नहीं, फिर कोशिश …|यह गेम दूसरी विंडो में खुला है।|यह गेम अब मौजूद नहीं है।|यहाँ पहले से दो खिलाड़ी हैं।|मेरे साथ बिलियर्ड खेलें! कोड: {code}|लेवल {n}|मेहमान|विज्ञापन हटाएँ|ख़रीदारी बहाल करें|धन्यवाद! विज्ञापन हट गए।|ख़रीदारी पूरी नहीं हुई।
गोपनीयता सेटिंग|संकेत के लिए छोटा वीडियो देखें?|देखें|भाषा`,
id: `Biliar|Puzzle Biliar|Lawan komputer|Mudah|Sedang|Sulit|Berdua di satu ponsel|Online dengan teman|Masukkan semua bola berwarna. Bola hitam harus tetap ada.|Kembali|Namamu|Buat permainan|Kode dari temanmu|Gabung|Kirim kode ini ke temanmu:|Bagikan undangan
Tautan disalin|Permainan dimulai saat kalian berdua hadir.|Batal|Main lagi|Menu|Semua level|Level berikutnya|Berhasil!|Nyaris!|Keluar dari permainan?|Lanjut main|Keluar|Permainan ini akan hilang.|Temanmu menang jika kamu keluar.
Di mana kamu memukul bola putih?|Atas membuatnya maju, bawah membuatnya kembali, samping mengubah pantulan di bantalan.|Tengah|Selesai|TARIK|Kamu|Komputer|Pemain {n}|Giliranmu|Giliran {name}|Meja terbuka|Tidak terhubung|Geser bola putih|Polos|Belang|Sekarang bola 8|Foul|Bola putih masuk|Tidak ada bola yang kena|Bola yang salah kena dulu|Tidak kena bantalan setelah kontak
Bola 8 masuk|Bola 8 masuk dengan foul|Bola 8 masuk terlalu cepat|{name} menyerah|Bola hitam harus tetap ada|Pukulan habis|Kamu menang!|Kamu kalah|{name} menang!|Tanding ulang|Menunggu jawaban …|{name} ingin tanding ulang!|Pukulan: {n}|Bola: {n}|Petunjuk: tenaga sekitar {n}%
Masukkan semua bola|Kode terdiri dari 6 karakter.|Server tidak terjangkau. Apakah kamu online?|Tidak ada koneksi, mencoba lagi …|Permainan terbuka di jendela lain.|Permainan ini sudah tidak ada.|Sudah ada dua pemain di sini.|Main biliar denganku! Kode: {code}|Level {n}|Tamu|Hapus iklan|Pulihkan pembelian|Terima kasih! Iklan sudah hilang.|Pembelian tidak berhasil.
Setelan privasi|Tonton video singkat untuk petunjuk?|Tonton|Bahasa`,
ja: `ビリヤード|ビリヤードパズル|コンピューターと対戦|かんたん|ふつう|むずかしい|1台で2人対戦|友だちとオンライン|色のボールをすべて落とそう。黒は残すこと。|戻る|あなたの名前|ゲームを作る|友だちのコード|参加|このコードを友だちに送ろう:|招待を共有
リンクをコピーしました|2人そろうとゲームが始まります。|キャンセル|もう一度|メニュー|全レベル|次のレベル|クリア!|おしい!|ゲームをやめますか?|続ける|やめる|このゲームは失われます。|やめると友だちの勝ちになります。
手球のどこを突く?|上は前に進み、下は戻り、横はクッションの跳ね返りが変わります。|中央|完了|引く|あなた|コンピューター|プレイヤー{n}|あなたの番|{name}の番|オープン|未接続|手球を動かす|ソリッド|ストライプ|次は8番|ファウル|手球が落ちた|どのボールにも当たらず|違うボールに先に当たった|当たった後クッションなし
8番を落とした|ファウルで8番を落とした|8番を早く落としすぎた|{name}が降参|黒は残すこと|ショットが残っていません|勝ち!|負け|{name}の勝ち!|再戦|返事を待っています…|{name}が再戦を希望!|ショット: {n}|ボール: {n}|ヒント: 強さは約{n}%
すべて落とそう|コードは6文字です。|サーバーに接続できません。オンラインですか?|接続なし、再試行中…|別の画面で開いています。|このゲームはもうありません。|すでに2人がプレイ中です。|ビリヤードで対戦しよう! コード: {code}|レベル{n}|ゲスト|広告を消す|購入を復元|ありがとう! 広告が消えました。|購入できませんでした。
プライバシー設定|短い動画を見てヒントをもらいますか?|見る|言語`,
ko: `당구|당구 퍼즐|컴퓨터와 대결|쉬움|보통|어려움|한 폰으로 둘이서|친구와 온라인|색깔 공을 모두 넣으세요. 검은 공은 남겨야 합니다.|뒤로|내 이름|게임 만들기|친구의 코드|참가|이 코드를 친구에게 보내세요:|초대 공유
링크 복사됨|두 사람이 모두 들어오면 시작합니다.|취소|다시 하기|메뉴|모든 레벨|다음 레벨|성공!|아깝다!|게임을 나갈까요?|계속하기|나가기|이 게임은 사라집니다.|나가면 친구가 이깁니다.
흰 공의 어디를 칠까요?|위는 따라가고, 아래는 돌아오고, 옆은 쿠션 반사가 바뀝니다.|가운데|완료|당기기|나|컴퓨터|플레이어 {n}|내 차례|{name} 차례|오픈 테이블|연결 안 됨|흰 공 옮기기|단색 공|줄무늬 공|이제 8번 공|파울|흰 공이 들어감|맞은 공 없음|다른 공을 먼저 맞힘|맞은 뒤 쿠션 없음
8번 공 성공|파울로 8번 공을 넣음|8번 공을 너무 일찍 넣음|{name} 기권|검은 공은 남겨야 합니다|남은 샷이 없습니다|승리!|패배|{name} 승리!|재대결|답을 기다리는 중…|{name}님이 재대결을 원해요!|샷: {n}|공: {n}|힌트: 세기 약 {n}%
공을 모두 넣으세요|코드는 6자입니다.|서버에 연결할 수 없습니다. 온라인인가요?|연결 없음, 다시 시도 중…|다른 창에서 열려 있습니다.|이 게임은 더 이상 없습니다.|이미 두 명이 플레이 중입니다.|나랑 당구 치자! 코드: {code}|레벨 {n}|손님|광고 제거|구매 복원|감사합니다! 광고가 사라졌어요.|구매하지 못했습니다.
개인정보 설정|짧은 영상을 보고 힌트를 받을까요?|보기|언어`,
'zh-Hans': `台球|台球谜题|对战电脑|简单|中等|困难|一部手机两人玩|和好友在线玩|打进所有彩球,黑球必须留下。|返回|你的名字|创建游戏|好友的代码|加入|把代码发给好友:|分享邀请
链接已复制|两人都到齐后游戏开始。|取消|再来一次|菜单|所有关卡|下一关|过关!|差一点!|离开游戏?|继续玩|离开|本局将丢失。|你离开后好友获胜。
击打白球的哪里?|打上方跟进,打下方回拉,打侧面改变碰库反弹。|中心|完成|下拉|你|电脑|玩家{n}|轮到你了|轮到{name}|未定花色|未连接|移动白球|全色|花色|现在打8号球|犯规|白球落袋|没有碰到球|先碰到错误的球|碰球后没有碰库
8号球落袋|犯规打进8号球|过早打进8号球|{name}认输|黑球必须留下|没有剩余杆数|你赢了!|你输了|{name}获胜!|再战一局|等待回应…|{name}想再战一局!|杆数:{n}|球数:{n}|提示:力度约{n}%
打进所有球|代码有6个字符。|无法连接服务器。你在线吗?|没有连接,正在重试…|游戏已在其他窗口打开。|这局游戏已不存在。|已经有两人在玩。|来和我打台球!代码:{code}|第{n}关|访客|移除广告|恢复购买|谢谢!广告已移除。|购买未成功。
隐私设置|观看短视频获得提示?|观看|语言`,
'zh-Hant': `撞球|撞球謎題|對戰電腦|簡單|中等|困難|一支手機兩人玩|和好友線上玩|打進所有彩球,黑球必須留下。|返回|你的名字|建立遊戲|好友的代碼|加入|把代碼傳給好友:|分享邀請
連結已複製|兩人都到齊後遊戲開始。|取消|再來一次|選單|所有關卡|下一關|過關!|差一點!|離開遊戲?|繼續玩|離開|本局將遺失。|你離開後好友獲勝。
擊打白球的哪裡?|打上方跟進,打下方回拉,打側面改變碰庫反彈。|中心|完成|下拉|你|電腦|玩家{n}|輪到你了|輪到{name}|未定花色|未連線|移動白球|全色|花色|現在打8號球|犯規|白球落袋|沒有碰到球|先碰到錯誤的球|碰球後沒有碰庫
8號球落袋|犯規打進8號球|過早打進8號球|{name}認輸|黑球必須留下|沒有剩餘桿數|你贏了!|你輸了|{name}獲勝!|再戰一局|等待回應…|{name}想再戰一局!|桿數:{n}|球數:{n}|提示:力道約{n}%
打進所有球|代碼有6個字元。|無法連線伺服器。你在線上嗎?|沒有連線,正在重試…|遊戲已在其他視窗開啟。|這局遊戲已不存在。|已經有兩人在玩。|來和我打撞球!代碼:{code}|第{n}關|訪客|移除廣告|恢復購買|謝謝!廣告已移除。|購買未成功。
隱私設定|觀看短片取得提示?|觀看|語言`,
};
export const TEXTE = {};
for (const [s, t] of Object.entries(roh)) {
  const w = t.split(/[|\n]/); TEXTE[s] = Object.fromEntries(SCHLUESSEL.map((k, i) => [k, w[i]])); TEXTE[s].anzahl = w.length;
}
// Spanisch für Lateinamerika: nur die Unterschiede
TEXTE['es-MX'] = { ...TEXTE.es, raetsel: 'Acertijos de billar', gegen: 'Contra la computadora', pc: 'Computadora', zwei: 'Dos en un celular', warten: 'La partida empieza cuando estén los dos.', gewonnen: '¡Ganaste!', verloren: 'Perdiste', kaufFehler: 'La compra no se completó.', videoTipp: '¿Ver un video corto para obtener una pista?' };

export const NAMEN = { en: 'English', de: 'Deutsch', fr: 'Français', es: 'Español (España)', 'es-MX': 'Español (Latinoamérica)', it: 'Italiano', 'pt-BR': 'Português (Brasil)', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', ar: 'العربية', hi: 'हिन्दी', id: 'Bahasa Indonesia', ja: '日本語', ko: '한국어', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文' };

export function waehle(liste) {    // Gerätesprachen der Reihe nach, sonst Englisch
  for (const roh of liste) {
    const [l, ...r] = String(roh).toLowerCase().split(/[-_]/);
    if (l === 'zh') return r.some((x) => ['hant', 'tw', 'hk', 'mo'].includes(x)) ? 'zh-Hant' : 'zh-Hans';
    if (l === 'es') return !r.length || r.includes('es') ? 'es' : 'es-MX';
    if (l === 'pt') return 'pt-BR';
    if (l === 'in') return 'id';
    if (NAMEN[l]) return l;
  }
  return 'en';
}
