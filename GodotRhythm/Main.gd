extends Node2D

@export var score_label: Label
@export var combo_label: Label
@export var note_scene: PackedScene

var score = 0
var combo = 0
var lane_positions = [200, 300, 400, 500]

func _ready():
	add_to_group("Main")
	_update_ui()
	
	var timer = Timer.new()
	timer.wait_time = 0.8
	timer.autostart = true
	timer.timeout.connect(_on_timer_timeout)
	add_child(timer)

func _on_timer_timeout():
	if not note_scene:
		print("請在 Inspector 中綁定 Note Scene")
		return
	var note = note_scene.instantiate()
	var random_lane = randi() % 4
	note.position = Vector2(lane_positions[random_lane], -50)
	add_child(note)

func add_score(amount):
	score += amount
	combo += 1
	_update_ui()

func reset_combo():
	combo = 0
	_update_ui()

func _update_ui():
	if score_label:
		score_label.text = "Score: " + str(score)
	if combo_label:
		combo_label.text = "Combo: " + str(combo)
