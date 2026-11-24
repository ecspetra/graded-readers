"""Choices shared by models, schemas and the admin."""

from __future__ import annotations

from enum import StrEnum


class Choices(StrEnum):
    """A string enum whose members have a human-readable label."""

    @property
    def label(self) -> str:
        return LABELS.get(self.value, self.value)

    @classmethod
    def values(cls) -> list[str]:
        return [member.value for member in cls]


class Language(Choices):
    ENGLISH = "en"
    SPANISH = "es"
    FRENCH = "fr"
    GERMAN = "de"
    ITALIAN = "it"
    RUSSIAN = "ru"
    PORTUGUESE = "pt"


class Level(Choices):
    A1 = "A1"
    A2 = "A2"
    B1 = "B1"
    B2 = "B2"
    C1 = "C1"
    C2 = "C2"


class ConversionStatus(Choices):
    PENDING = "pending"
    PROCESSING = "processing"
    DONE = "done"
    FAILED = "failed"


class BlockType(Choices):
    PARAGRAPH = "paragraph"
    HEADING = "heading"
    IMAGE = "image"
    DIVIDER = "divider"


class Tag(Choices):
    # Form
    FICTION = "fiction"
    NON_FICTION = "non-fiction"
    NOVEL = "novel"
    NOVELLA = "novella"
    SHORT_STORIES = "short-stories"
    POETRY = "poetry"
    PLAY = "play"
    GRAPHIC_NOVEL = "graphic-novel"
    ESSAYS = "essays"
    LETTERS = "letters"
    DIARY = "diary"

    # Fiction genres
    CLASSIC = "classic"
    LITERARY_FICTION = "literary-fiction"
    CONTEMPORARY = "contemporary"
    MYSTERY = "mystery"
    DETECTIVE = "detective"
    CRIME = "crime"
    THRILLER = "thriller"
    SUSPENSE = "suspense"
    HORROR = "horror"
    GOTHIC = "gothic"
    GHOST_STORY = "ghost-story"
    SCIENCE_FICTION = "science-fiction"
    DYSTOPIA = "dystopia"
    FANTASY = "fantasy"
    MAGICAL_REALISM = "magical-realism"
    ROMANCE = "romance"
    ADVENTURE = "adventure"
    HISTORICAL_FICTION = "historical-fiction"
    WAR = "war"
    WESTERN = "western"
    SPY = "spy"
    DRAMA = "drama"
    COMEDY = "comedy"
    HUMOR = "humor"
    SATIRE = "satire"
    TRAGEDY = "tragedy"
    COMING_OF_AGE = "coming-of-age"
    FAMILY_SAGA = "family-saga"
    PSYCHOLOGICAL = "psychological"
    PHILOSOPHICAL_FICTION = "philosophical-fiction"
    FAIRY_TALE = "fairy-tale"
    FABLE = "fable"
    FOLKLORE = "folklore"
    MYTHOLOGY = "mythology"
    LEGEND = "legend"
    ANIMAL_STORY = "animal-story"

    # Non-fiction topics
    BIOGRAPHY = "biography"
    AUTOBIOGRAPHY = "autobiography"
    MEMOIR = "memoir"
    HISTORY = "history"
    SCIENCE = "science"
    NATURE = "nature"
    TECHNOLOGY = "technology"
    PHILOSOPHY = "philosophy"
    PSYCHOLOGY = "psychology"
    RELIGION = "religion"
    POLITICS = "politics"
    ECONOMICS = "economics"
    BUSINESS = "business"
    SELF_HELP = "self-help"
    HEALTH = "health"
    SPORTS = "sports"
    TRAVEL = "travel"
    FOOD = "food"
    ART = "art"
    MUSIC = "music"
    CULTURE = "culture"
    TRUE_CRIME = "true-crime"
    JOURNALISM = "journalism"
    EDUCATION = "education"
    LANGUAGE = "language"

    # Audience
    CHILDREN = "children"
    MIDDLE_GRADE = "middle-grade"
    YOUNG_ADULT = "young-adult"
    ADULT = "adult"

    # Themes and setting
    EVERYDAY_LIFE = "everyday-life"
    FRIENDSHIP = "friendship"
    LOVE = "love"
    FAMILY = "family"
    SCHOOL = "school"
    WORK = "work"
    CITY_LIFE = "city-life"
    SURVIVAL = "survival"
    SEA = "sea"
    SPACE = "space"
    TIME_TRAVEL = "time-travel"
    SUPERNATURAL = "supernatural"
    SOCIAL_ISSUES = "social-issues"
    IDENTITY = "identity"
    IMMIGRATION = "immigration"


LABELS: dict[str, str] = {
    "en": "English",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "it": "Italian",
    "ru": "Russian",
    "pt": "Portuguese",
    "A1": "A1 · Beginner",
    "A2": "A2 · Elementary",
    "B1": "B1 · Intermediate",
    "B2": "B2 · Upper-intermediate",
    "C1": "C1 · Advanced",
    "C2": "C2 · Proficient",
    "pending": "Pending",
    "processing": "Processing",
    "done": "Done",
    "failed": "Failed",
    "paragraph": "Paragraph",
    "heading": "Heading",
    "image": "Image",
    "divider": "Divider",
    "fiction": "Fiction",
    "non-fiction": "Non-fiction",
    "novel": "Novel",
    "novella": "Novella",
    "short-stories": "Short Stories",
    "poetry": "Poetry",
    "play": "Play",
    "graphic-novel": "Graphic Novel",
    "essays": "Essays",
    "letters": "Letters",
    "diary": "Diary",
    "classic": "Classic",
    "literary-fiction": "Literary Fiction",
    "contemporary": "Contemporary",
    "mystery": "Mystery",
    "detective": "Detective",
    "crime": "Crime",
    "thriller": "Thriller",
    "suspense": "Suspense",
    "horror": "Horror",
    "gothic": "Gothic",
    "ghost-story": "Ghost Story",
    "science-fiction": "Science Fiction",
    "dystopia": "Dystopia",
    "fantasy": "Fantasy",
    "magical-realism": "Magical Realism",
    "romance": "Romance",
    "adventure": "Adventure",
    "historical-fiction": "Historical Fiction",
    "war": "War",
    "western": "Western",
    "spy": "Spy",
    "drama": "Drama",
    "comedy": "Comedy",
    "humor": "Humor",
    "satire": "Satire",
    "tragedy": "Tragedy",
    "coming-of-age": "Coming of Age",
    "family-saga": "Family Saga",
    "psychological": "Psychological",
    "philosophical-fiction": "Philosophical Fiction",
    "fairy-tale": "Fairy Tale",
    "fable": "Fable",
    "folklore": "Folklore",
    "mythology": "Mythology",
    "legend": "Legend",
    "animal-story": "Animal Story",
    "biography": "Biography",
    "autobiography": "Autobiography",
    "memoir": "Memoir",
    "history": "History",
    "science": "Science",
    "nature": "Nature",
    "technology": "Technology",
    "philosophy": "Philosophy",
    "psychology": "Psychology",
    "religion": "Religion",
    "politics": "Politics",
    "economics": "Economics",
    "business": "Business",
    "self-help": "Self-help",
    "health": "Health",
    "sports": "Sports",
    "travel": "Travel",
    "food": "Food",
    "art": "Art",
    "music": "Music",
    "culture": "Culture",
    "true-crime": "True Crime",
    "journalism": "Journalism",
    "education": "Education",
    "language": "Language",
    "children": "Children",
    "middle-grade": "Middle Grade",
    "young-adult": "Young Adult",
    "adult": "Adult",
    "everyday-life": "Everyday Life",
    "friendship": "Friendship",
    "love": "Love",
    "family": "Family",
    "school": "School",
    "work": "Work",
    "city-life": "City Life",
    "survival": "Survival",
    "sea": "Sea",
    "space": "Space",
    "time-travel": "Time Travel",
    "supernatural": "Supernatural",
    "social-issues": "Social Issues",
    "identity": "Identity",
    "immigration": "Immigration",
}
