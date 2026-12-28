import pytest

from app.books.genres import detect_tags


@pytest.mark.parametrize(
    ("subjects", "tags"),
    [
        (
            [
                "Private investigators--England--Fiction",
                "Dogs--Fiction",
                "Detective and mystery stories",
            ],
            ["detective", "mystery", "fiction"],
        ),
        (
            ["Science fiction", "Horror tales", "Gothic fiction (Literary genre)"],
            ["horror", "gothic", "science-fiction", "fiction"],
        ),
        (["Love stories", "Bildungsromans"], ["romance", "coming-of-age", "fiction"]),
        (["Fantasy"], ["fantasy", "fiction"]),
        (["Classic", "Coming of age"], ["classic", "coming-of-age"]),
        (["Austen, Jane, 1775-1817--Biography"], ["biography"]),
    ],
)
def test_subjects_become_tags(subjects, tags):
    assert sorted(detect_tags(subjects)) == sorted(tags)


def test_a_novel_set_in_the_past_is_not_a_history_book():
    tags = detect_tags(["Great Britain--History--19th century--Juvenile fiction"])

    assert tags == ["children", "fiction"]


def test_unknown_subjects_give_no_tags():
    assert detect_tags([]) == []
    assert detect_tags(["Gardens", "Yorkshire (England)"]) == []
