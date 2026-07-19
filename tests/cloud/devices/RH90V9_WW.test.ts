import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import DUT from '@/cloud/devices/RH90V9_WW'
import type { Metadata } from '@/cloud/thinq'
import { MockHAConnection, MockThinq2Device, buf, hex } from '@/tests/helpers/mocks'

const DEVICE_ID = 'test-id'
const MODEL_ID = 'RH90V9_WW'
const META: Metadata = { modelId: MODEL_ID, modelName: 'RH90V9_WW', swVersion: '2.10.123' }

// All hex dumps below are real packets from rethink-capture of
// RH90V9_WW, deviceType 202. processAABB receives the inner AABB body.
// 0xEC body is 56 bytes: [0]=0x30 [1]=0xEC [2]=0x00 | prev 26B @3 | curr 26B @30.

// Ready / INITIAL, no course selected.
// cloud: {"state":"INITIAL"}
const SAMPLE_INITIAL = buf(
    'aa3c30ec001900000000000000000000000000000000000000010000006b00001901000000000000000000000000000808000000000000006b0049bb',
)

// Door open error.
// cloud: {"error":"ERROR_DOOR","state":"ERROR"}
const SAMPLE_ERROR_DOOR = buf(
    'aa3c30ec001901000000000000000000000000000808000000000000006b0000190500000000000f000000000000000008000000010000006b006dbb',
)

// Power off after error cleared.
// cloud: {"error":"ERROR_NO","state":"POWEROFF"}
const SAMPLE_POWEROFF = buf(
    'aa3c30ec00190500000000000f000000000000000008000000010000006b00001900000000000000000000000000000008000000050000006b0061bb',
)

// Remote start enabled on ready unit.
// cloud: {"remoteStart":"REMOTE_START_ON"}
const SAMPLE_REMOTE_ON = buf(
    'aa3c30ec001901000000000000000000000000000808000000000000006b00001901000000000000000000000000000809000000000000006b0078bb',
)

// Delicates, EcoHybrid Eco, remain 48 min, process Drying 1.
// cloud: {"courseDryer24inchBase":"DELICATES","ecoHybrid":"ECOHYBRID_ECO","processState":"DRY_LV1","remainTimeMinute":48}
const SAMPLE_DELICATES = buf(
    'aa3c30ec001901000000000000000000000000000808000000000000006b00001901003000000a00000102000000000808000000000000006b003cbb',
)

// Wool, remain 29 min.
// cloud: {"courseDryer24inchBase":"WOOL","remainTimeMinute":29}
const SAMPLE_WOOL = buf(
    'aa3c30ec001901003000000a00000102000000000808000000000000006b00001901001d00000b00000102000000000808000000000000006b00c1bb',
)

// Quick dry, EcoHybrid Turbo, remain 30 min.
// cloud: {"courseDryer24inchBase":"QUICKDRY","ecoHybrid":"ECOHYBRID_TURBO","remainTimeMinute":30}
const SAMPLE_QUICKDRY = buf(
    'aa3c30ec001901003200000800000102000000000808000000000000006b00001901001e00000900000302000000000808000000000000006b00c0bb',
)

// Rack dry 3:00, EcoHybrid Eco.
// cloud: {"courseDryer24inchBase":"RACKDRY","ecoHybrid":"ECOHYBRID_ECO","remainTimeHour":3,"remainTimeMinute":0}
const SAMPLE_RACKDRY = buf(
    'aa3c30ec001901001e00000900000302000000000808000000000000006b00001901030000000c00000102000000000808000000000000006b003fbb',
)

// Refresh / Deodorization smart course, process Drying 3, remain 39 min.
// cloud: {course REFRESH, ecoHybrid TURBO, processState DRY_LV3, remain 0:39, smartCourse DEODORIZATION}
const SAMPLE_REFRESH = buf(
    'aa3c30ec001901010000000e00000102000000000808000000000000006b00001901002700000100000304000000000808000000006b00006b008dbb',
)

// Easy care, dry level Cupboard, remain 1:20.
// cloud: {"courseDryer24inchBase":"EASYCARE","dryLevel":"DRYLEVEL_CUPBOARD","remainTimeHour":1,"remainTimeMinute":20}
const SAMPLE_EASYCARE = buf(
    'aa3c30ec001901023700000400000302000000000808000000000000006b00001901011400000500030302000000000808000000000000006b00c5bb',
)

// Cotton plus Eco, dry level Cupboard (byte 8 = 0x03).
// cloud: {"courseDryer24inchBase":"COTTONPLUS","ecoHybrid":"ECOHYBRID_ECO"}
const SAMPLE_COTTONPLUS = buf(
    'aa3c30ec001901021e00000700030302000000000808000000000000006b00001901021e00001900030102000000000808000000000000006b00cfbb',
)

// Dry level Extra on Cotton plus, remain 3:00.
// cloud: {"dryLevel":"DRYLEVEL_EXTRA","remainTimeHour":3,"remainTimeMinute":0}
const SAMPLE_DRY_EXTRA = buf(
    'aa3c30ec001901021e00001900030102000000000808000000000000006b00001901030000001900040102000000000808000000000000006b00dbbb',
)

// Dry level Iron, remain 1:50.
// cloud: {"dryLevel":"DRYLEVEL_IRON","remainTimeHour":1,"remainTimeMinute":50}
const SAMPLE_DRY_IRON = buf(
    'aa3c30ec001901030000001900040102000000000808000000000000006b00001901013200001900010102000000000808000000000000006b00cabb',
)

// Child lock ON (flagsA bit 0x10).
// cloud: {"childLock":"CHILDLOCK_ON"}
const SAMPLE_CHILD_LOCK_ON = buf(
    'aa3c30ec001901021e00001900030102000000000808000000000000006b00001901021e00001900030102000000001808000000000000006b00efbb',
)

// Child lock OFF.
// cloud: {"childLock":"CHILDLOCK_OFF"}
const SAMPLE_CHILD_LOCK_OFF = buf(
    'aa3c30ec001901021e00001900030102000000001808000000000000006b00001901021e00001900030102000000000808000000000000006b00efbb',
)

// Anti-crease ON (flagsA bit 0x02).
// cloud: {"antiCrease":"ANTICREASE_ON"}
const SAMPLE_ANTI_CREASE_ON = buf(
    'aa3c30ec001901021e00000700030302000000000808000000000000006b00001901021e00000700030302000000000a08000000000000006b00d9bb',
)

// Anti-crease OFF (transient flagsB 0x20 bit is unrelated blink).
// cloud: {"antiCrease":"ANTICREASE_OFF"}
const SAMPLE_ANTI_CREASE_OFF = buf(
    'aa3c30ec001901021e00000700030302000000000a08000000000000006b00001901021e00000700030302000000000808200000000000006b00f9bb',
)

// Tub clean, process Drying 2, remain 3:00, no dry level.
// cloud: {"courseDryer24inchBase":"TUB_CLEAN","dryLevel":"NO_DRYLEVEL","processState":"DRY_LV2","remainTimeHour":3,"remainTimeMinute":0}
const SAMPLE_TUB_CLEAN = buf(
    'aa3c30ec001901021e00000700030302000000000808000000000000006b00001901030000001300000303000000000808000000000000006b0022bb',
)

// Condenser care.
// cloud: {"courseDryer24inchBase":"CONDENSER_CARE","dryLevel":"NO_DRYLEVEL","ecoHybrid":"ECOHYBRID_TURBO","processState":"DRY_LV2","remainTimeHour":1,"remainTimeMinute":5}
const SAMPLE_CONDENSER = buf(
    'aa3c30ec001901021e00001900030102000000000808000000000000006b00001901010500001200000303000000000808000000000000006b00dcbb',
)

// Running Quick dry: remain 30, initial 30, remote start on.
// cloud: {"initialTimeMinute":30,"remoteStart":"REMOTE_START_ON","state":"RUNNING"}
const SAMPLE_RUNNING = buf(
    'aa3c30ec001901001e00000900000302000000000808000000000000006b00001902001e001e0900000302000000000009500000010000006b00b8bb',
)

// Running, remain 22, process Drying 2.
// cloud: {"processState":"DRY_LV2","remainTimeMinute":22}
const SAMPLE_RUNNING_DRY2 = buf(
    'aa3c30ec0019020017001e0900000302000000000009000043010000006b000019020016001e0900000303000000000009000052010000006b0068bb',
)

// Cooling + self-clean ON, remain 2.
// cloud: {"processState":"COOL","remainTimeMinute":2,"selfClean":"SELFCLEAN_ON"}
const SAMPLE_COOLING = buf(
    'aa3c30ec0019020003001e0900000304000000000009000132010000006b000019020002001e090000030500000000200900013c010000006b0041bb',
)

// Cycle end.
// cloud: {"processState":"END","remoteStart":"REMOTE_START_OFF","selfClean":"SELFCLEAN_OFF","state":"END"}
const SAMPLE_END = buf(
    'aa3c30ec0019020001001e090000030500000000200900013e010000006b000019040001001e0900000307000000000808000142020000006b0065bb',
)

// Cloud→device commands (power-off captured; power-on/start/pause match washer AABB).
const CMD_POWER_OFF = buf('aa09f0240101009cbb')

// start() must emit the same inner payload so the dryer leaves provisioning blink.
const CMD_STATUS_QUERY = 'F0ED112101000000180413140000'
const CMD_STATUS_QUERY_FRAMED = buf('aa12f0ed1121010000001804131400005abb')

// Single-record 0xEB reply to F0ED. Delicates Eco, remain 48.
const SAMPLE_EB_DELICATES = buf('aa2130eb001901003000000a00000102000000000008000000000000006b00e5bb')

// Non-status packets that must be ignored silently.
const SAMPLE_72_REMOTE = buf('aa09307200c9004bbb')
const SAMPLE_3E = buf('aa0b303e00b600b601c5bb')
const SAMPLE_E2 = buf('aa2130e2031902001e001e0900000302000000000009500142010000006b0018bb')
const SAMPLE_ACK = buf('aa083000240053bb')

function makeDevice() {
    const ha = new MockHAConnection()
    const thinq = new MockThinq2Device(DEVICE_ID, META)
    const dev = new DUT(ha.asConnection(), thinq, META)
    return { ha, thinq, dev }
}

describe(MODEL_ID, () => {
    test('config exposes dryer entities', () => {
        const { ha } = makeDevice()
        const cfg = ha.devices[DEVICE_ID].config
        assert.ok(cfg, 'config published')
        const components = cfg!.components as Record<string, Record<string, unknown>>
        for (const c of [
            'power',
            'start',
            'pause',
            'status',
            'process_state',
            'course',
            'dry_level',
            'eco_hybrid',
            'remaining_time',
            'remote_start',
            'child_lock',
            'anti_crease',
            'self_clean',
            'error',
        ]) {
            assert.ok(components[c], `component ${c} present`)
        }
    })

    test('INITIAL ready state', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_INITIAL)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.power, 'ON')
        assert.equal(p.status, 'Ready')
        assert.equal(p.course, 'Not selected')
        assert.equal(p.remaining_time, 0)
        assert.equal(p.error, 'OFF')
        assert.equal(p.remote_start, 'OFF')
    })

    test('door-open error', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_ERROR_DOOR)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.status, 'Error')
        assert.equal(p.error, 'ON')
        assert.equal(p.error_message, 'Door open')
    })

    test('power off', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_POWEROFF)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.power, 'OFF')
        assert.equal(p.status, 'Off')
        assert.equal(p.process_state, 'Off')
        assert.equal(p.error, 'OFF')
    })

    test('remote start ON', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_REMOTE_ON)
        assert.equal(ha.devices[DEVICE_ID].properties.remote_start, 'ON')
    })

    test('Delicates Eco remain 48', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_DELICATES)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.course, 'Delicates')
        assert.equal(p.eco_hybrid, 'Eco')
        assert.equal(p.process_state, 'Drying 1')
        assert.equal(p.remaining_time, 48)
        assert.equal(p.dry_level, 'None')
    })

    test('Wool remain 29', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_WOOL)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.course, 'Wool')
        assert.equal(p.remaining_time, 29)
    })

    test('Quick dry Turbo', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_QUICKDRY)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.course, 'Quick dry')
        assert.equal(p.eco_hybrid, 'Turbo')
        assert.equal(p.remaining_time, 30)
    })

    test('Rack dry 3 hours Eco', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_RACKDRY)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.course, 'Rack dry')
        assert.equal(p.eco_hybrid, 'Eco')
        assert.equal(p.remaining_time, 180)
    })

    test('Refresh smart course Deodorization', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_REFRESH)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.course, 'Refresh')
        assert.equal(p.smart_course, 'Deodorization')
        assert.equal(p.process_state, 'Drying 3')
        assert.equal(p.remaining_time, 39)
        assert.equal(p.eco_hybrid, 'Turbo')
    })

    test('Easy care Cupboard dry level', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_EASYCARE)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.course, 'Easy care')
        assert.equal(p.dry_level, 'Cupboard')
        assert.equal(p.remaining_time, 80)
    })

    test('Cotton plus Eco', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_COTTONPLUS)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.course, 'Cotton plus')
        assert.equal(p.eco_hybrid, 'Eco')
        assert.equal(p.dry_level, 'Cupboard')
    })

    test('dry level Extra', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_DRY_EXTRA)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.dry_level, 'Extra')
        assert.equal(p.remaining_time, 180)
    })

    test('dry level Iron', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_DRY_IRON)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.dry_level, 'Iron')
        assert.equal(p.remaining_time, 110)
    })

    test('child lock ON/OFF', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_CHILD_LOCK_ON)
        // HA lock device_class: OFF = locked
        assert.equal(ha.devices[DEVICE_ID].properties.child_lock, 'OFF')
        thinq.emit('data', SAMPLE_CHILD_LOCK_OFF)
        assert.equal(ha.devices[DEVICE_ID].properties.child_lock, 'ON')
    })

    test('anti-crease ON/OFF', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_ANTI_CREASE_ON)
        assert.equal(ha.devices[DEVICE_ID].properties.anti_crease, 'ON')
        thinq.emit('data', SAMPLE_ANTI_CREASE_OFF)
        assert.equal(ha.devices[DEVICE_ID].properties.anti_crease, 'OFF')
    })

    test('Tub clean', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_TUB_CLEAN)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.course, 'Tub clean')
        assert.equal(p.process_state, 'Drying 2')
        assert.equal(p.dry_level, 'None')
        assert.equal(p.remaining_time, 180)
    })

    test('Condenser care', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_CONDENSER)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.course, 'Condenser care')
        assert.equal(p.eco_hybrid, 'Turbo')
        assert.equal(p.process_state, 'Drying 2')
        assert.equal(p.remaining_time, 65)
    })

    test('Running Quick dry with initial time', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_RUNNING)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.status, 'Running')
        assert.equal(p.course, 'Quick dry')
        assert.equal(p.remaining_time, 30)
        assert.equal(p.initial_time, 30)
        assert.equal(p.remote_start, 'ON')
        assert.equal(p.process_state, 'Drying 1')
    })

    test('Running process advances to Drying 2', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_RUNNING_DRY2)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.status, 'Running')
        assert.equal(p.process_state, 'Drying 2')
        assert.equal(p.remaining_time, 22)
    })

    test('Cooling with self-clean', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_COOLING)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.process_state, 'Cooling')
        assert.equal(p.self_clean, 'ON')
        assert.equal(p.remaining_time, 2)
    })

    test('cycle End', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_END)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.status, 'End')
        assert.equal(p.process_state, 'End')
        assert.equal(p.remote_start, 'OFF')
        assert.equal(p.self_clean, 'OFF')
    })

    test('non-status packets are ignored', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_72_REMOTE)
        thinq.emit('data', SAMPLE_3E)
        thinq.emit('data', SAMPLE_E2)
        thinq.emit('data', SAMPLE_ACK)
        assert.deepEqual(ha.devices[DEVICE_ID].properties, {})
    })

    test('power OFF sends captured command', () => {
        const { thinq, dev } = makeDevice()
        dev.setProperty('power', 'OFF')
        assert.equal(thinq.outbox.length, 1)
        assert.equal(hex(thinq.outbox[0]), hex(CMD_POWER_OFF))
    })

    test('start() sends the F0ED status-query packet (LG cloud wake-up)', () => {
        const { thinq, dev } = makeDevice()
        thinq.resetRecorder()
        dev.start()
        assert.equal(thinq.outbox.length, 1)
        assert.equal(hex(thinq.outbox[0]), hex(CMD_STATUS_QUERY_FRAMED))
        // also verify inner payload matches the capture body
        assert.equal(hex(thinq.outbox[0].subarray(2, thinq.outbox[0].length - 2)), CMD_STATUS_QUERY)
    })

    test('0xEB single-record reply to status query is decoded', () => {
        const { ha, thinq } = makeDevice()
        thinq.emit('data', SAMPLE_EB_DELICATES)
        const p = ha.devices[DEVICE_ID].properties
        assert.equal(p.power, 'ON')
        assert.equal(p.status, 'Ready')
        assert.equal(p.course, 'Delicates')
        assert.equal(p.eco_hybrid, 'Eco')
        assert.equal(p.process_state, 'Drying 1')
        assert.equal(p.remaining_time, 48)
        assert.equal(p.dry_level, 'None')
    })
})
