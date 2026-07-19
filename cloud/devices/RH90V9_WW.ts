import HADevice from './base'
import { Device as Thinq2Device } from '../thinq2/device'
import { type Connection } from '../homeassistant'
import { type Metadata } from '../thinq'
import { allowExtendedType } from '@/util/casting'
import AABBDevice from './aabb_device'

const STATES: Record<number, string> = {
    0x00: 'Off',
    0x01: 'Ready',
    0x02: 'Running',
    0x04: 'End',
    0x05: 'Error',
}

const PROCESS: Record<number, string> = {
    0x00: 'Detecting',
    0x02: 'Drying 1',
    0x03: 'Drying 2',
    0x04: 'Drying 3',
    0x05: 'Cooling',
    0x07: 'End',
}

const COURSES: Record<number, string> = {
    0x00: 'Not selected',
    0x01: 'Refresh',
    0x02: 'Towels',
    0x04: 'Bulky item',
    0x05: 'Easy care',
    0x06: 'Mix fabric',
    0x07: 'Cotton normal',
    0x08: 'Sportswear',
    0x09: 'Quick dry',
    0x0a: 'Delicates',
    0x0b: 'Wool',
    0x0c: 'Rack dry',
    0x0e: 'Warm air',
    0x10: 'Allergy care',
    0x12: 'Condenser care',
    0x13: 'Tub clean',
    0x19: 'Cotton plus',
}

const DRY_LEVELS: Record<number, string> = {
    0x00: 'None',
    0x01: 'Iron',
    0x03: 'Cupboard',
    0x04: 'Extra',
}

const ECO_HYBRID: Record<number, string> = {
    0x00: 'Off',
    0x01: 'Eco',
    0x03: 'Turbo',
}

const ERRORS: Record<number, string> = {
    0x00: 'OK',
    0x0f: 'Door open',
}

const SMART_COURSES: Record<number, string> = {
    0x00: 'Not selected',
    0x6b: 'Deodorization',
}

export default class Device extends AABBDevice {
    constructor(HA: Connection, thinq: Thinq2Device, meta: Metadata) {
        super(HA, thinq)
        this.setConfig(
            allowExtendedType({
                ...HADevice.config(meta, { name: 'LG Dryer' }),
                components: {
                    power: {
                        platform: 'switch',
                        unique_id: '$deviceid-power',
                        state_topic: '$this/power',
                        command_topic: '$this/power/set',
                        name: '',
                        icon: 'mdi:tumble-dryer',
                    },
                    start: {
                        platform: 'button',
                        unique_id: '$deviceid-start',
                        command_topic: '$this/start/set',
                        payload_press: '',
                        name: 'Start',
                        icon: 'mdi:play-circle-outline',
                    },
                    pause: {
                        platform: 'button',
                        unique_id: '$deviceid-pause',
                        command_topic: '$this/pause/set',
                        payload_press: '',
                        name: 'Pause',
                        icon: 'mdi:pause-circle-outline',
                    },
                    status: {
                        platform: 'sensor',
                        unique_id: '$deviceid-status',
                        state_topic: '$this/status',
                        name: 'Status',
                        icon: 'mdi:state-machine',
                        device_class: 'enum',
                        options: Object.values(STATES),
                    },
                    process_state: {
                        platform: 'sensor',
                        unique_id: '$deviceid-process_state',
                        state_topic: '$this/process_state',
                        name: 'Process',
                        icon: 'mdi:progress-clock',
                        device_class: 'enum',
                        options: ['Off', ...Object.values(PROCESS)],
                    },
                    error: {
                        platform: 'binary_sensor',
                        unique_id: '$deviceid-error',
                        state_topic: '$this/error',
                        name: 'Error',
                        icon: 'mdi:check-circle',
                        device_class: 'problem',
                        entity_category: 'diagnostic',
                    },
                    error_message: {
                        platform: 'sensor',
                        unique_id: '$deviceid-error-message',
                        state_topic: '$this/error_message',
                        name: 'Error message',
                        icon: 'mdi:alert-circle-outline',
                        device_class: 'enum',
                        entity_category: 'diagnostic',
                        options: Object.values(ERRORS),
                    },
                    course: {
                        platform: 'sensor',
                        unique_id: '$deviceid-course',
                        state_topic: '$this/course',
                        name: 'Course',
                        icon: 'mdi:tumble-dryer',
                        device_class: 'enum',
                        options: Object.values(COURSES),
                    },
                    dry_level: {
                        platform: 'sensor',
                        unique_id: '$deviceid-dry_level',
                        state_topic: '$this/dry_level',
                        name: 'Dry level',
                        icon: 'mdi:water-percent',
                        device_class: 'enum',
                        options: Object.values(DRY_LEVELS),
                    },
                    eco_hybrid: {
                        platform: 'sensor',
                        unique_id: '$deviceid-eco_hybrid',
                        state_topic: '$this/eco_hybrid',
                        name: 'EcoHybrid',
                        icon: 'mdi:leaf',
                        device_class: 'enum',
                        options: Object.values(ECO_HYBRID),
                    },
                    smart_course: {
                        platform: 'sensor',
                        unique_id: '$deviceid-smart_course',
                        state_topic: '$this/smart_course',
                        name: 'Smart course',
                        icon: 'mdi:creation',
                        device_class: 'enum',
                        options: Object.values(SMART_COURSES),
                    },
                    remaining_time: {
                        platform: 'sensor',
                        unique_id: '$deviceid-remaining_time',
                        state_topic: '$this/remaining_time',
                        device_class: 'duration',
                        unit_of_measurement: 'min',
                        name: 'Remaining time',
                    },
                    initial_time: {
                        platform: 'sensor',
                        unique_id: '$deviceid-initial_time',
                        state_topic: '$this/initial_time',
                        device_class: 'duration',
                        unit_of_measurement: 'min',
                        name: 'Initial time',
                    },
                    remote_start: {
                        platform: 'binary_sensor',
                        unique_id: '$deviceid-remote_start',
                        state_topic: '$this/remote_start',
                        name: 'Remote start',
                        icon: 'mdi:play-circle-outline',
                    },
                    child_lock: {
                        platform: 'binary_sensor',
                        unique_id: '$deviceid-child_lock',
                        state_topic: '$this/child_lock',
                        name: 'Child lock',
                        device_class: 'lock',
                    },
                    anti_crease: {
                        platform: 'binary_sensor',
                        unique_id: '$deviceid-anti_crease',
                        state_topic: '$this/anti_crease',
                        name: 'Anti-crease',
                        icon: 'mdi:iron-outline',
                    },
                    self_clean: {
                        platform: 'binary_sensor',
                        unique_id: '$deviceid-self_clean',
                        state_topic: '$this/self_clean',
                        name: 'Self clean',
                        icon: 'mdi:spray-bottle',
                    },
                },
            }),
        )
    }

    processRecord(rec: Buffer) {
        const state = rec[1]
        const remain = rec[2] * 60 + rec[3]
        const initial = rec[5]
        const course = rec[6]
        const error = rec[7]
        const dryLevel = rec[8]
        const ecoHybrid = rec[9]
        const process = rec[10]
        const flagsA = rec[15]
        const flagsB = rec[16]
        const smartCourse = rec[21]

        this.publishProperty('power', state > 0 ? 'ON' : 'OFF')
        this.publishProperty('status', STATES[state] ?? 'unknown')
        this.publishProperty('process_state', state === 0 ? 'Off' : (PROCESS[process] ?? 'unknown'))
        this.publishProperty('error_message', ERRORS[error] ?? 'unknown')
        this.publishProperty('error', error ? 'ON' : 'OFF')
        this.publishProperty('course', COURSES[course] ?? 'unknown')
        this.publishProperty('dry_level', DRY_LEVELS[dryLevel] ?? 'unknown')
        this.publishProperty('eco_hybrid', ECO_HYBRID[ecoHybrid] ?? 'unknown')
        this.publishProperty('smart_course', SMART_COURSES[smartCourse] ?? 'unknown')
        this.publishProperty('remaining_time', remain)
        this.publishProperty('initial_time', initial)
        this.publishProperty('remote_start', flagsB & 0x01 ? 'ON' : 'OFF')
        this.publishProperty('child_lock', flagsA & 0x10 ? 'OFF' : 'ON')
        this.publishProperty('anti_crease', flagsA & 0x02 ? 'ON' : 'OFF')
        this.publishProperty('self_clean', flagsA & 0x20 ? 'ON' : 'OFF')
    }

    start() {
        this.send(Buffer.from('F0ED112101000000180413140000', 'hex'))
    }

    processAABB(buf: Buffer) {
        if (buf[0] !== 0x30) return

        if (buf[1] === 0xec && buf.length === 56) {
            this.processRecord(buf.subarray(30, 56))
        } else if (buf[1] === 0xeb && buf.length === 29) {
            this.processRecord(buf.subarray(3, 29))
        }
    }

    setProperty(prop: string, mqttValue: string) {
        if (prop === 'power') {
            if (mqttValue === 'ON') {
                this.send(Buffer.from('F02A0100', 'hex'))
            } else if (mqttValue === 'OFF') {
                this.send(Buffer.from('F024010100', 'hex'))
            }
        }

        if (prop === 'pause') this.send(Buffer.from('F024040100', 'hex'))
        if (prop === 'start') this.send(Buffer.from(mqttValue || 'F024050100', 'hex'))
    }
}
